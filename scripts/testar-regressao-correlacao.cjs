'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Executa o código NTSL com o interpretador local e simula apenas as APIs do Profit.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start);
const { compile, runtime } = new Function('assert', `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const source = readFileSync(join(__dirname, '..', 'src/indicadores/correlacao.ntsl'), 'utf8');
// O compilador do Profit exige carimbos posicionais em séries próprias.
assert.equal((source.match(/\b(?:Date|Time)\s*\[/gi) ?? []).length, 0,
  'Date/Time posicionais diretos sinalizados pelo compilador');
const tickers = ['VALE3', 'IFNC', 'PETR4', 'DI1FUT', 'WDOFUT', 'ISPFUT'];
const slots = ['Vale', 'SetorFinanceiro', 'Petrobras', 'Juros', 'Dolar', 'Observacional'];

// O interpretador compartilhado não possui a sintaxe Asset.Open/Close nem Media com série.
let adapted = source;
slots.forEach((slot, i) => {
  adapted = adapted.replace(new RegExp(`${slot}\\("${tickers[i]}", feed(?:Bovespa|BMF)\\);`), `${slot}(${i + 1});`)
    .replace(new RegExp(`${slot}\\.Open`, 'g'), `AuxOpen(${i + 1})`)
    .replace(new RegExp(`${slot}\\.Close`, 'g'), `AuxClose(${i + 1})`);
});
adapted = adapted.replace(/Media\((Periodo(?:Curto|Longo)), seriePrincipal\)/g, 'MediaFonte($1)');
const program = compile(adapted);
program.series.add('serieprincipal');

const day = 1261222;
const prices = [100, 110, 105, 103, 104, 120, 108, 104, 103];
const flow = [0, 1, 0.9, 0.3, 0.2, 0.6, 0.8, 0.4, 0.3];
const params = { PeriodoPivo: 1, ToleranciaBarras: 1, InicioVista: 900, UsarMedias: false };
const time = minute => Math.floor(minute / 60) * 100 + minute % 60;
function fixture(highs = prices, returns = flow, options = {}) {
  return highs.map((high, i) => {
    const top = options.mirror ? 300 - high : high;
    const values = options.values ? options.values(i, returns[i]) : [0, 0, 0, 0, 0, returns[i]];
    return [top - 5, top, top - 10, top - 5, day, time(540 + i), 100, 100,
      values.map(value => value == null ? null : 100 + (options.mirror ? -value : value))];
  });
}

function boot(bars, overrides = {}, { ticker = 'WING27', period = 1, graph = 1 } = {}) {
  const model = runtime(program, bars, { ...params, ...overrides });
  const native = model.call.bind(model);
  let index = 0;
  const drawing = [];
  model.call = (name, args) => {
    if (name === 'graphicinterval') return graph;
    if (name === 'graphicoffset') return period;
    if (name === 'getasset') return args.length ? tickers[args[0] - 1] : ticker;
    if (name === 'stringstartswith') return args[0].startsWith(args[1]);
    if (name === 'auxopen') return bars[index][8][args[0] - 1] == null ? 0 : 100;
    if (name === 'auxclose') return bars[index][8][args[0] - 1] ?? 0;
    if (name === 'timetominutes') return Math.floor(args[0] / 100) * 60 + args[0] % 100;
    if (name === 'mediafonte') {
      let sum = 0;
      for (let j = 0; j < args[0]; j++) sum += model.get('serieprincipal', j);
      return sum / args[0];
    }
    if (name === 'horizontalline' || name === 'setplotstyle') {
      drawing.push([name, ...args]);
      return 0;
    }
    return native(name, args);
  };
  return { step(i, last = true) {
    index = i;
    drawing.length = 0;
    return [...model.step(i, last), ...drawing];
  } };
}

function run(bars, overrides, graph) {
  const model = boot(bars, overrides, graph);
  return bars.map((_, i) => model.step(i, i === bars.length - 1));
}

function signals(calls) {
  return calls.flatMap((drawings, bar) => drawings.filter(([name, label]) => name === 'plottext' && / DIV (ALTA|BAIXA)/.test(label))
    .map(([, label]) => ({ bar, label })));
}

function segments(calls) {
  return calls.flatMap((drawings, bar) => drawings.filter(([name]) => name === 'linesegment')
    .map(([, ...args]) => ({ bar, args })));
}

function near(value, expected) { assert.ok(Math.abs(value - expected) < 1e-9, `${value} != ${expected}`); }

// COR-5/7: o segundo topo da fonte ocorre uma barra após o topo do WIN.
const bear = run(fixture());
assert.deepEqual(signals(bear), [{ bar: 8, label: 'ISPFUT DIV BAIXA' }]);
assert.equal(segments(bear).length, 1);
const segment = segments(bear)[0];
assert.equal(segment.bar, 8);
near(segment.args[0], 1);
near(segment.args[1], 0.8);
assert.deepEqual(segment.args.slice(2, 5), [day, day, false]);
assert.deepEqual(segment.args.slice(11, 13), [901, 906]);
console.log('PASS COR-5/7: divergência baixista, pivôs independentes e publicação');

function noSignals(bars, overrides, graph) { assert.deepEqual(signals(run(bars, overrides, graph)), []); }

const bull = run(fixture(prices, flow, { mirror: true }));
assert.deepEqual(signals(bull), [{ bar: 8, label: 'ISPFUT DIV ALTA' }]);
near(segments(bull)[0].args[0], -1);
near(segments(bull)[0].args[1], -0.8);
assert.notEqual(segments(bull)[0].args[6], segment.args[6]);
const plateau = run(fixture(prices, [0, 1, 1, 0.3, 0.2, 0.8, 0.8, 0.4, 0.3]));
assert.deepEqual(signals(plateau), signals(bear));
assert.deepEqual(segments(plateau)[0].args.slice(11, 13), [902, 906]);
const pricePlateau = run(fixture([100, 110, 110, 103, 104, 120, 120, 104, 103, 102],
  [0, 1, 1, 0.3, 0.2, 0.8, 0.8, 0.4, 0.3, 0.2]));
assert.deepEqual(signals(pricePlateau), [{ bar: 9, label: 'ISPFUT DIV BAIXA' }]);
assert.deepEqual(segments(pricePlateau)[0].args.slice(11, 13), [902, 906]);
noSignals(fixture(prices, [0, 1, 1, 0.3, 0.2, 1, 1, 0.4, 0.3]));
noSignals(fixture(prices, [0, 1, 1, 0.3, 0.2, 0.8, 0.8, 0.8, 0.8]));
noSignals(fixture(), { ToleranciaBarras: 0 });
noSignals(fixture(), { MaxBarrasEntrePivos: 3 });
assert.deepEqual(signals(run(fixture(), { MaxBarrasEntrePivos: 4 })), signals(bear));
const tied = run(fixture([100, 101, 102, 110, 105, 103, 104, 120, 108, 104, 103],
  [0, 0.3, 1, 0.2, 1.5, 0.3, 0.2, 0.8, 0.4, 0.3, 0.2]));
assert.deepEqual(signals(tied), [{ bar: 10, label: 'ISPFUT DIV BAIXA' }]);
assert.deepEqual(segments(tied)[0].args.slice(11, 13), [902, 907]);
console.log('PASS COR-5: alta, platôs de preço e fonte, igualdade, distância e empate');

// A fonte pode antecipar o WIN: dois topos intermercados confirmados quatro
// candles antes dos respectivos topos do preço. A tolerância deve permitir os pares.
const leadingPrice = Array.from({ length: 33 }, (_, i) => i === 10 ? 110 : i === 22 ? 120 : 100);
const leadingFlow = leadingPrice.map((_, i) => i === 6 ? 1 : i === 18 ? 0.8 : 0);
const leading = fixture(leadingPrice, leadingFlow, { values: (_, value) => [value, value, value, 0, 0, 0] });
const leadingParams = { PeriodoPivo: 3, MostrarObservacional: false };
noSignals(leading, { ...leadingParams, ToleranciaBarras: 2 });
const delayedPrice = run(leading, { ...leadingParams, ToleranciaBarras: 5 });
assert.deepEqual(signals(delayedPrice), [{ bar: 31, label: 'DIRETO DIV BAIXA' }]);
assert.deepEqual(segments(delayedPrice)[0].args.slice(11, 13), [906, 918]);
console.log('PASS COR-5: antecipação de quatro candles pela linha direta, tolerância de cinco candles');

// Quando a intenção é aproveitar a antecipação da fonte, dispensar a espera
// dos candidatos posteriores sem diminuir a janela anterior de pareamento.
const fastLead = run(leading, { ...leadingParams, ToleranciaBarras: 5, ToleranciaPosterior: 0 });
assert.deepEqual(signals(fastLead), [{ bar: 26, label: 'DIRETO DIV BAIXA' }]);
assert.deepEqual(segments(fastLead)[0].args.slice(11, 13), [906, 918]);
const fastMarker = fastLead[26].find(([name]) => name === 'plottext');
near(fastMarker[5], 0.8); // Ancorar o rótulo no extremo da linha, mesmo após a queda.
const lateWindow = run(leading, { ...leadingParams, ToleranciaBarras: 5, ToleranciaPosterior: 1 });
assert.deepEqual(signals(lateWindow), [{ bar: 27, label: 'DIRETO DIV BAIXA' }]);
noSignals(fixture(), { ToleranciaPosterior: 0 }); // O segundo pivô da fonte é posterior ao preço.
assert.deepEqual(signals(run(fixture(), { ToleranciaPosterior: 1 })), signals(bear));
assert.deepEqual(signals(run(fixture(), { ToleranciaBarras: 0, ToleranciaPosterior: 1 })), signals(bear));
console.log('PASS COR-5/7: janelas anterior/posterior independentes, publicação antecipada e posição do rótulo');

// O topo interno pode receber o segundo pivô da fonte provisoriamente.
// Uma máxima maior ainda dentro da janela deve poder confirmar a divergência.
const internalPrice = Array.from({ length: 36 }, (_, i) => i === 10 ? 110 : i === 18 ? 108 : i === 25 ? 120 : 100);
const internalFlow = internalPrice.map((_, i) => i === 7 ? 1 : i === 20 ? 0.8 : 0);
const internal = fixture(internalPrice, internalFlow, { values: (_, value) => [value, value, value, 0, 0, 0] });
const internalParams = { ...leadingParams, ToleranciaBarras: 6 };
const structuralLead = run(internal, internalParams);
assert.deepEqual(signals(structuralLead), [{ bar: 35, label: 'DIRETO DIV BAIXA' }]);
assert.deepEqual(segments(structuralLead)[0].args.slice(11, 13), [907, 920]);
const fastStructural = run(internal, { ...internalParams, ToleranciaPosterior: 0 });
assert.deepEqual(signals(fastStructural), [{ bar: 29, label: 'DIRETO DIV BAIXA' }]);
assert.deepEqual(segments(fastStructural)[0].args.slice(11, 13), [907, 920]);
const mirroredInternal = fixture(internalPrice, internalFlow, {
  mirror: true, values: (_, value) => [value, value, value, 0, 0, 0],
});
assert.deepEqual(signals(run(mirroredInternal, internalParams)), [{ bar: 35, label: 'DIRETO DIV ALTA' }]);
const alreadyDivergent = fixture(internalPrice.map((price, i) => i === 18 ? 115 : price), internalFlow,
  { values: (_, value) => [value, value, value, 0, 0, 0] });
assert.deepEqual(signals(run(alreadyDivergent, internalParams)), [{ bar: 28, label: 'DIRETO DIV BAIXA' }]);
assert.equal(segments(run(alreadyDivergent, internalParams)).length, 1);
const newestSource = fixture(internalPrice, internalFlow.map((value, i) => i === 27 ? 0.6 : value),
  { values: (_, value) => [value, value, value, 0, 0, 0] });
const preferred = run(newestSource, internalParams);
assert.deepEqual(signals(preferred), [{ bar: 35, label: 'DIRETO DIV BAIXA' }]);
assert.deepEqual(segments(preferred)[0].args.slice(11, 13), [907, 927]);
const structuralReplay = boot(internal, internalParams);
internal.forEach((_, i) => {
  const first = structuralReplay.step(i, true);
  assert.deepEqual(structuralReplay.step(i, true), first);
  assert.deepEqual(structuralReplay.step(i, i === internal.length - 1), structuralLead[i]);
});
console.log('PASS COR-5: reassociação estrutural de alta/baixa e publicação única por pivô');

const structural = fixture([100, 150, 120, 110, 130, 110, 105, 160, 130, 120, 110],
  [0, 1, 0.7, 0.3, 0.4, 0.2, 0.1, 0.8, 0.4, 0.3, 0.2]);
const structureSignal = run(structural);
assert.deepEqual(signals(structureSignal), [{ bar: 10, label: 'ISPFUT DIV BAIXA' }]);
assert.deepEqual(segments(structureSignal)[0].args.slice(11, 13), [901, 907]);
noSignals(structural, { MaxBarrasEntrePivos: 5 });
const reuse = fixture([100, 110, 100, 120, 100, 130, 100, 95, 90],
  [0, 0.2, 1, 0.4, 0.3, 0.8, 0.6, 0.4, 0.2]);
// Uma origem reassociada continua sendo comparada apenas com outra origem da fonte.
assert.deepEqual(signals(run(reuse)), [{ bar: 8, label: 'ISPFUT DIV BAIXA' }]);
assert.deepEqual(segments(run(reuse))[0].args.slice(11, 13), [902, 905]);
console.log('PASS COR-5: referência estrutural e extremos distintos');

const sources = fixture(prices, flow, { values: (_, value) => [value, value, value, -value, -value, value] });
const enabled = { TipoSomatorio: 2, MostrarVale: true, MostrarFinanceiro: true, MostrarPetrobras: true,
  MostrarJuros: true, MostrarDolar: true, MostrarAtivoGrafico: true, UsarMedias: true, PeriodoCurto: 1, PeriodoLongo: 1 };
const all = run(sources, enabled);
const expectedSources = ['VALE3', 'IFNC', 'PETR4', 'DI1FUT', 'WDOFUT', 'ISPFUT', 'DIRETO', 'INVERSO', 'CESTA', 'MM CURTA', 'MM LONGA'];
assert.deepEqual(signals(all), expectedSources.map(name => ({ bar: 8, label: `${name} DIV BAIXA` })));
const allSegments = segments(all);
assert.equal(allSegments.length, 11);
allSegments.forEach(({ args }, i) => {
  const sign = i === 3 || i === 4 ? -1 : 1;
  near(args[0], sign);
  near(args[1], sign * 0.8);
});
const bruto = run(sources, { ...enabled, InverterGrupo: false, TipoSomatorio: 1 });
const indexInverso = signals(bruto).findIndex(({ label }) => label === 'INVERSO DIV BAIXA');
assert.ok(indexInverso >= 0);
near(segments(bruto)[indexInverso].args[0], -1);
near(segments(bruto)[indexInverso].args[1], -0.8);
assert.ok(!signals(bruto).some(({ label }) => label.startsWith('CESTA')));
const partial = fixture(prices, flow, { values: (i, value) => [value, value, value, i === 4 ? null : -value, -value, value] });
assert.deepEqual(signals(run(partial, { TipoSomatorio: 2, MostrarJuros: true })), [
  { bar: 8, label: 'ISPFUT DIV BAIXA' }, { bar: 8, label: 'DIRETO DIV BAIXA' },
]);
console.log('PASS COR-5/6: onze fontes, orientação inversa, cesta, visibilidade e ausência isolada');

// Médias de 45/100: o preço forma topos distantes 55 barras. As duas médias
// já aquecidas têm topos confirmados nas mesmas barras, ambos menores no segundo.
const longHigh = Array.from({ length: 168 }, (_, i) => i === 104 ? 110 : i === 159 ? 120 : 100);
const longFlow = longHigh.map((_, i) => i < 104 ? 0 : i === 104 ? 2 : i < 159 ? -1 : i === 159 ? 4 : -2);
const meansBars = fixture(longHigh, longFlow, { values: (_, value) => [value, value, value, 0, 0, 0] });
const means = run(meansBars, { MostrarObservacional: false, MostrarGrupos: false, UsarMedias: true,
  PeriodoPivo: 3, ToleranciaBarras: 2 });
assert.deepEqual(signals(means), [{ bar: 165, label: 'MM CURTA DIV BAIXA' }, { bar: 165, label: 'MM LONGA DIV BAIXA' }]);
const meanSegments = segments(means);
near(meanSegments[0].args[0], 2 / 45);
near(meanSegments[0].args[1], -40 / 45);
near(meanSegments[1].args[0], 2 / 100);
near(meanSegments[1].args[1], -48 / 100);
assert.ok(!means[43].some(([name, slot]) => name === 'plotn' && slot === 11));
assert.ok(means[44].some(([name, slot]) => name === 'plotn' && slot === 11));
assert.ok(!means[98].some(([name, slot]) => name === 'plotn' && slot === 12));
assert.ok(means[99].some(([name, slot]) => name === 'plotn' && slot === 12));
console.log('PASS COR-3/5/6: divergências e aquecimento das médias padrão de 45/100');

for (const override of [
  { MostrarDivergencias: false }, { MostrarObservacional: false }, { SeriesConferidas: false },
  { Diagnostico: 6 }, { PeriodoPivo: 0 }, { PeriodoPivo: 21 }, { PeriodoPivo: 1.5 },
  { ToleranciaBarras: -1 }, { ToleranciaBarras: 11 }, { ToleranciaPosterior: -2 }, { ToleranciaPosterior: 11 },
  { ToleranciaPosterior: 0.5 }, { MaxBarrasEntrePivos: 0 }, { MaxBarrasEntrePivos: 501 },
]) noSignals(fixture(), override);
noSignals(fixture(), {}, { ticker: 'WDOFUT' });
noSignals(fixture(), {}, { period: 5 });
noSignals(fixture(), {}, { graph: 2 });
assert.deepEqual(signals(run(fixture(), {}, { ticker: 'WINFUT' })), signals(bear));
for (const mutate of [
  bars => { bars[4][8][5] = null; },
  bars => { bars[4][5] = 905; bars[5][5] = 906; bars[6][5] = 907; bars[7][5] = 908; bars[8][5] = 909; },
  bars => { bars.slice(4).forEach(bar => { bar[4] += 1; }); },
  bars => { bars[4][1] = 1; },
  bars => { bars[8][4] += 1; },
]) {
  const bars = fixture();
  mutate(bars);
  noSignals(bars);
}
const openBar = fixture();
openBar[8][1] = 1;
openBar[8][8][5] = null;
assert.deepEqual(signals(run(openBar)), signals(bear));
const replayBars = fixture();
const replay = boot(replayBars);
for (let i = 0; i < replayBars.length; i++) {
  const first = replay.step(i, true);
  assert.deepEqual(replay.step(i, true), first);
  assert.deepEqual(replay.step(i, i === replayBars.length - 1), bear[i]);
}
const nextDay = fixture().map(bar => { bar[4] += 1; return bar; });
const twoDays = run([...fixture(), ...nextDay]);
assert.deepEqual(signals(twoDays), [{ bar: 8, label: 'ISPFUT DIV BAIXA' }, { bar: 17, label: 'ISPFUT DIV BAIXA' }]);
assert.deepEqual(segments(twoDays).map(({ args }) => args.slice(2, 4)), [[day, day], [day + 1, day + 1]]);
const plots = calls => calls.map(drawings => drawings.filter(([action]) => !['linesegment', 'plottext'].includes(action)));
assert.deepEqual(plots(run(sources, { ...enabled, MostrarDivergencias: false })), plots(all));
assert.deepEqual(program.inputs, {
  vale: 1, setorfinanceiro: 2, petrobras: 3, juros: 4, dolar: 5, observacional: 6,
  tiposomatorio: 1, considerar: 2, mediasimples: true, invertergrupo: true, usarmedias: true,
  periodocurto: 45, periodolongo: 100, mostrarvale: false, mostrarfinanceiro: false, mostrarpetrobras: false,
  mostrarjuros: false, mostrardolar: false, mostrarobservacional: true, mostrarativografico: false,
  mostrargrupos: true, mostrarcesta: true, iniciovista: 1000, fimvista: 1800, iniciofuturos: 900,
  fimjuros: 1800, fimdolar: 1830, inicioobservacional: 900, fimobservacional: 1800, iniciografico: 900,
  fimgrafico: 1825, seriesconferidas: true, diagnostico: 0, toleranciafuturosmin: 5,
  mostrardivergencias: true, periodopivo: 3, toleranciabarras: 2, maxbarrasentrepivos: 60, toleranciaposterior: -1,
});
assert.ok(!bear.at(-1).some(([name]) => name === 'plotn'));
console.log('PASS COR-6/7: chave, WINFUT, configuração inválida, sessão, Replay e plots preservados');
