'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Reutiliza o interpretador NTSL local e simula somente os dados da plataforma.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start);
const { compile, runtime } = new Function('assert', `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const source = readFileSync(join(__dirname, '..', 'src/indicadores/cvd-divergence.ntsl'));
const program = compile(source);

const day = 1261218;
const inputs = { PeriodoPivo: 1, ToleranciaBarras: 1, ModoComparacao: 0, DetectarAltista: false };
const high = [100, 110, 105, 103, 104, 120, 108, 104, 103];
const cvd = [0, 100, 90, 30, 20, 60, 80, 40, 30];

function fixture(prices = high, flow = cvd, period = 5, mirror = false) {
  return prices.map((price, i) => {
    const top = mirror ? 310 - price : price;
    const minute = 570 + i * period;
    return [top - 5, top, top - 10, top - 5, day,
      Math.floor(minute / 60) * 100 + minute % 60, 100, 100, 50, 50, mirror ? -flow[i] : flow[i]];
  });
}

function boot(bars, params = {}, period = 5, graph = 1) {
  const model = runtime(program, bars, { ...inputs, ...params });
  const get = model.get.bind(model);
  const call = model.call.bind(model);
  let index = 0;
  const nativeCalls = [];
  model.get = (name, lag = 0) => {
    if (name === 'agressionvolbuy') return bars[index - lag]?.[8] ?? 0;
    if (name === 'agressionvolsell') return bars[index - lag]?.[9] ?? 0;
    return get(name, lag);
  };
  model.call = (name, args) => {
    if (name === 'graphicinterval') return graph;
    if (name === 'graphicoffset') return period;
    if (['accagresssaldo', 'rsi', 'balanceofpower'].includes(name)) nativeCalls.push([name, ...args]);
    if (name === 'accagresssaldo') return bars[index][10] * (args[0] === 0 ? 100 : args[0] === 2 ? 0.1 : 1);
    if (name === 'rsi') return bars[index][11] ?? 50;
    if (name === 'balanceofpower') return bars[index][12] ?? 0;
    return call(name, args);
  };
  return { nativeCalls, step(i, last) { index = i; return model.step(i, last); } };
}

function run(bars, params, period, graph) {
  const terminal = boot(bars, params, period, graph);
  const calls = bars.map((_, i) => terminal.step(i, i === bars.length - 1));
  return { calls, terminal };
}

function signals(calls) {
  return calls.flatMap((drawings, bar) => drawings.filter(([name, label]) => name === 'plottext' && /^(CVD|RSI|BOP)( \+ (CVD|RSI|BOP))* DIV /.test(label)).map((call) => ({ bar, label: call[1] })));
}

function segments(calls) {
  return calls.flatMap((drawings, bar) => drawings.filter(([name]) => name === 'linesegment').map((call) => ({ bar, args: call.slice(1) })));
}

function noSignal(bars, params, period, graph) {
  assert.deepEqual(signals(run(bars, params, period, graph).calls), []);
}

// CVD-01, CVD-02: segundo CVD está uma barra após o segundo topo do preço.
const bearish = run(fixture());
assert.deepEqual(signals(bearish.calls), [{ bar: 8, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
const priceSegment = segments(bearish.calls)[0];
assert.equal(priceSegment.bar, 8);
assert.deepEqual(priceSegment.args.slice(0, 4), [110, 120, day, day]);
assert.deepEqual(priceSegment.args.slice(11, 13), [935, 955]);

// A mesma divergência no painel de CVD tem os extremos efetivamente pareados.
const flowPanel = run(fixture(), { ModoExibicao: 1 });
assert.deepEqual(signals(flowPanel.calls), signals(bearish.calls));
const flowSegment = segments(flowPanel.calls)[0];
assert.deepEqual(flowSegment.args.slice(0, 4), [100, 80, day, day]);
assert.deepEqual(flowSegment.args.slice(11, 13), [935, 1000]);
assert.ok(flowPanel.calls[0].some(([name, value]) => name === 'plot' && value === 0));
assert.ok(flowPanel.calls[7].some(([name, value]) => name === 'plot' && value === 40));
assert.ok(flowPanel.calls[8].some(([name]) => name === 'noplot'));
assert.deepEqual(segments(run(fixture(), { MostrarLinhas: false }).calls), []);
assert.deepEqual(signals(run(fixture(), { MostrarLinhas: false }).calls), signals(bearish.calls));
console.log('PASS CVD-01/02/07: pareamento independente e escalas de desenho');

// CVD-02: a busca também aceita o CVD anterior ao preço e desempata pelo mais antigo.
const earlier = run(fixture(high, [0, 100, 90, 30, 80, 60, 40, 20, 10]), { ModoExibicao: 1 });
assert.deepEqual(signals(earlier.calls), signals(bearish.calls));
assert.deepEqual(segments(earlier.calls)[0].args.slice(11, 13), [935, 950]);
const tied = run(fixture([100, 101, 102, 110, 105, 103, 104, 120, 108, 104, 103],
  [0, 30, 100, 20, 150, 30, 20, 80, 40, 30, 20]), { ModoExibicao: 1 });
assert.deepEqual(signals(tied.calls), [{ bar: 10, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
assert.deepEqual(segments(tied.calls)[0].args.slice(11, 13), [940, 1005]);
noSignal(fixture(), { ToleranciaBarras: 0 });
const aligned = run(fixture(high, [0, 100, 90, 30, 20, 80, 40, 30, 20]), { ToleranciaBarras: 0 });
assert.deepEqual(signals(aligned.calls), [{ bar: 7, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
console.log('PASS CVD-02: tolerância inclusiva, sincronia e desempate');

// CVD-03: comparação estrita, ausência de pivô e consumo de um CVD por preço.
for (const flow of [
  [0, 100, 90, 30, 20, 60, 100, 40, 30],
  [0, 100, 90, 30, 20, 60, 110, 40, 30],
  [0, 100, 90, 30, 20, 80, 80, 40, 30],
]) noSignal(fixture(high, flow));
noSignal(fixture([100, 110, 105, 103, 104, 110, 108, 104, 103]));
noSignal(fixture([100, 110, 105, 103, 104, 120, 120, 104, 103]));
const reuse = fixture([100, 110, 100, 120, 100, 130, 100, 95, 90], [0, 20, 100, 40, 30, 80, 60, 40, 20]);
noSignal(reuse);
const brokeChain = fixture([100, 110, 100, 105, 120, 105, 100, 130, 105, 100, 95],
  [0, 100, 90, 80, 70, 60, 50, 75, 40, 30, 20]);
noSignal(brokeChain);
// Um quarto pivô após a quebra produz sinal se dois novos pares forem válidos.
const recovered = run(fixture([100, 110, 100, 105, 120, 105, 100, 130, 105, 100, 140, 105, 100, 95],
  [0, 100, 90, 80, 70, 60, 50, 75, 40, 30, 60, 40, 30, 20]));
assert.deepEqual(signals(recovered.calls), [{ bar: 13, label: 'CVD DIV BAIXA | 75.00 > 60.00' }]);
const negative = run(fixture(high, cvd.map((value) => value - 100)));
assert.deepEqual(signals(negative.calls), [{ bar: 8, label: 'CVD DIV BAIXA | 0.00 > -20.00' }]);
console.log('PASS CVD-03: igualdade, consumo, continuidade estrutural e CVD negativo');

// CVD-04: espelho altista opcional com níveis e horários corretos.
const mirrored = fixture(high, cvd, 5, true);
noSignal(mirrored);
const bullish = run(mirrored, { DetectarAltista: true });
assert.deepEqual(signals(bullish.calls), [{ bar: 8, label: 'CVD DIV ALTA | -100.00 < -80.00' }]);
assert.deepEqual(segments(bullish.calls)[0].args.slice(0, 2), [190, 180]);
const bullishFlow = run(mirrored, { DetectarAltista: true, ModoExibicao: 1 });
assert.deepEqual(segments(bullishFlow.calls)[0].args.slice(0, 2), [-100, -80]);
console.log('PASS CVD-04: espelho altista e opção desligada');

// CVD-05: fronteiras de trecho, validade e limites de distância.
assert.deepEqual(signals(run(fixture(), { MaxBarrasEntrePivos: 4 }).calls), signals(bearish.calls));
noSignal(fixture(), { MaxBarrasEntrePivos: 3 });
for (const mutate of [
  (bars) => bars.slice(4).forEach((bar) => { bar[4] += 1; }),
  (bars) => { bars.at(-1)[4] += 1; },
  (bars) => { bars[4][5] = 951; },
  (bars) => { bars[4][8] = 0; bars[4][9] = 0; },
  (bars) => { bars[4][8] = -1; },
  (bars) => { bars[4][1] = 1; },
  (bars) => { bars[4][4] = 0; },
]) {
  const bars = fixture();
  mutate(bars);
  noSignal(bars);
}
for (const params of [
  { PeriodoPivo: 0 }, { PeriodoPivo: 21 }, { PeriodoPivo: 1.5 },
  { ToleranciaBarras: -1 }, { ToleranciaBarras: 11 }, { ToleranciaBarras: 0.5 },
  { MaxBarrasEntrePivos: 0 }, { MaxBarrasEntrePivos: 501 }, { MaxBarrasEntrePivos: 1.5 },
  { TipoCVD: -1 }, { TipoCVD: 3 }, { TipoCVD: 1.5 }, { ModoExibicao: 4 },
]) {
  const calls = run(fixture(), { ModoExibicao: 1, ...params }).calls;
  assert.deepEqual(signals(calls), []);
  assert.ok(calls.every((drawing) => drawing.some(([name]) => name === 'noplot')));
}
noSignal(fixture(), {}, 5, 2);
noSignal(fixture(), {}, 0);
assert.deepEqual(signals(run(fixture(high, cvd, 1), {}, 1).calls), signals(bearish.calls));
const widePrices = Array.from({ length: 132 }, (_, i) => Math.max(100, 200 - Math.abs(i - 35) * 4, 220 - Math.abs(i - 100) * 4));
const wideCvd = Array.from({ length: 132 }, (_, i) => Math.max(-100, 1000 - Math.abs(i - 25) * 30, 800 - Math.abs(i - 110) * 30));
const wide = fixture(widePrices, wideCvd, 1);
assert.deepEqual(signals(run(wide, { PeriodoPivo: 20, ToleranciaBarras: 10, MaxBarrasEntrePivos: 65 }, 1).calls),
  [{ bar: 131, label: 'CVD DIV BAIXA | 1000.00 > 800.00' }]);
noSignal(wide, { PeriodoPivo: 20, ToleranciaBarras: 9 }, 1);
console.log('PASS CVD-05: sessão, lacunas, dados inválidos, configuração e período');

// CVD-06: o candle de publicação não participa da detecção; recarga é determinística.
const ticks = fixture();
const live = run(ticks);
const last = ticks.length - 1;
const expected = live.calls[last];
assert.deepEqual(signals(run(ticks.slice(0, -1)).calls), []);
ticks[last][1] = 99999;
ticks[last][10] = -80000;
ticks[last][8] = 0;
ticks[last][9] = 0;
assert.deepEqual(live.terminal.step(last, true), expected);
assert.deepEqual(run(ticks).calls, live.calls);
const replay = boot(ticks);
ticks.forEach((_, i) => {
  assert.deepEqual(replay.step(i, true), live.calls[i]);
  assert.deepEqual(replay.step(i, false), live.calls[i]);
});
const defaults = run(fixture([100, 101, 102, 103, 110, 109, 108, 107, 104, 105, 106, 107, 120, 119, 118, 117, 116, 115, 114],
  [0, 20, 40, 100, 90, 80, 70, 60, 40, 30, 35, 40, 60, 80, 70, 60, 50, 40, 30]),
{ PeriodoPivo: 3, ToleranciaBarras: 2 });
assert.deepEqual(signals(defaults.calls), [{ bar: 18, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
console.log('PASS CVD-06: latência, invariância durante ticks, Replay local e parâmetros padrão');

for (const [type, value] of [[0, 10000], [1, 100], [2, 10]]) {
  const calls = run(fixture(), { ModoExibicao: 1, TipoCVD: type }).calls;
  assert.ok(calls[1].some(([name, plot]) => name === 'plot' && plot === value));
}
const panelBars = fixture();
const panelLive = run(panelBars, { ModoExibicao: 1 });
assert.ok(!panelLive.calls.at(-1).some(([name]) => name === 'plot'));
assert.ok(panelLive.terminal.step(8, false).some(([name, value]) => name === 'plot' && value === 30));
const after = fixture([...high, 102], [...cvd, 20]);
assert.deepEqual(signals(run(after, { ModoExibicao: 1 }).calls), signals(bearish.calls));
console.log('PASS CVD-07: tipos de CVD e plot em barras fechadas');

// CVD-09: um topo estrutural permanece relevante mesmo com pivôs internos entre os extremos.
const structural = fixture([100, 150, 120, 110, 130, 110, 105, 160, 130, 120, 110],
  [0, 100, 70, 30, 40, 20, 10, 80, 40, 30, 20]);
const structureSignal = run(structural, { ModoComparacao: 1 });
assert.deepEqual(signals(structureSignal.calls), [{ bar: 10, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
assert.deepEqual(segments(structureSignal.calls)[0].args.slice(0, 2), [150, 160]);
noSignal(structural, { ModoComparacao: 0 });
noSignal(structural, { ModoComparacao: 1, MaxBarrasEntrePivos: 5 });
assert.deepEqual(signals(run(brokeChain, { ModoComparacao: 1 }).calls),
  [{ bar: 10, label: 'CVD DIV BAIXA | 100.00 > 75.00' }]);
assert.equal(program.inputs.modocomparacao, 1);
const mirroredStructure = fixture([100, 150, 120, 110, 130, 110, 105, 160, 130, 120, 110],
  [0, 100, 70, 30, 40, 20, 10, 80, 40, 30, 20], 5, true);
assert.deepEqual(signals(run(mirroredStructure, { ModoComparacao: 1, DetectarAltista: true }).calls),
  [{ bar: 10, label: 'CVD DIV ALTA | -100.00 < -80.00' }]);
const sameReference = fixture([100, 150, 120, 110, 150, 110, 105, 160, 130, 120, 110],
  [0, 100, 70, 30, 90, 20, 10, 80, 40, 30, 20]);
assert.deepEqual(signals(run(sameReference, { ModoComparacao: 1 }).calls),
  [{ bar: 10, label: 'CVD DIV BAIXA | 90.00 > 80.00' }]);
const highestReference = fixture([100, 130, 120, 110, 150, 110, 105, 160, 130, 120, 110],
  [0, 100, 70, 30, 60, 20, 10, 80, 40, 30, 20]);
assert.deepEqual(signals(run(highestReference, { ModoComparacao: 1 }).calls),
  [{ bar: 7, label: 'CVD DIV BAIXA | 100.00 > 60.00' }]);
for (const mutate of [
  (bars) => bars.slice(3).forEach((bar) => { bar[4] += 1; }),
  (bars) => { bars[3][8] = 0; bars[3][9] = 0; },
  (bars) => { bars[3][5] = 946; },
]) {
  const bars = structural.map((bar) => [...bar]);
  mutate(bars);
  noSignal(bars, { ModoComparacao: 1 });
}
noSignal(structural, { ModoComparacao: 2 });
const historicalStructure = run(structural, { ModoComparacao: 1 });
assert.deepEqual(historicalStructure.terminal.step(10, true), historicalStructure.calls[10]);

// Forma estrutural semelhante à captura reportada: dois grandes topos a 59 barras
// de distância, com topos internos de preço e CVD ascendentes antes do segundo.
function interpolated(anchors) {
  const values = [];
  for (let i = 1; i < anchors.length; i++) {
    const [from, startValue] = anchors[i - 1];
    const [to, endValue] = anchors[i];
    for (let bar = from; bar < to; bar++) values[bar] = startValue + (endValue - startValue) * (bar - from) / (to - from);
    values[to] = endValue;
  }
  return values;
}
const largeSwing = fixture(
  interpolated([[0,100],[5,150],[12,105],[20,130],[30,115],[35,140],[45,100],[55,145],[59,130],[64,160],[70,120]]),
  interpolated([[0,0],[5,100],[12,20],[20,50],[30,30],[35,60],[45,10],[55,70],[59,50],[63,80],[70,40]]), 1);
const largeInputs = { PeriodoPivo: 3, ToleranciaBarras: 2, ModoComparacao: 1 };
const largeSignal = run(largeSwing, largeInputs, 1);
assert.deepEqual(signals(largeSignal.calls), [{ bar: 70, label: 'CVD DIV BAIXA | 100.00 > 80.00' }]);
assert.deepEqual(segments(largeSignal.calls)[0].args.slice(0, 2), [150, 160]);
noSignal(largeSwing, { ...largeInputs, ModoComparacao: 0 }, 1);
noSignal(largeSwing, { ...largeInputs, MaxBarrasEntrePivos: 58 }, 1);

// CVD-10: evitar contextos posicionais de Date e Time dentro das chamadas de desenho.
assert.doesNotMatch(source.toString(), /\b(?:Date|Time)\s*\[/i);
console.log('PASS CVD-09/10: referência estrutural e coordenadas capturadas em séries');

// CVD-11: o diagnóstico não altera os sinais e mostra a razão da ausência de divergência.
function diagnostic(result) {
  return result.calls.at(-1).find(([name, text]) => name === 'plottext' && text.startsWith('CVD DIAG'))?.[1];
}
const diagnosed = run(structural, { ModoComparacao: 1, MostrarDiagnostico: true });
assert.deepEqual(signals(diagnosed.calls), signals(structureSignal.calls));
assert.match(diagnostic(diagnosed), /P 150\.00\/160\.00 \| CVD 100\.00\/80\.00 \| DIV$/);
assert.match(diagnostic(run(structural, { ModoComparacao: 0, MostrarDiagnostico: true })), /P 130\.00\/160\.00 \| CVD 40\.00\/80\.00 \| CVD SEM LH$/);
assert.match(diagnostic(run(structural, { ModoComparacao: 2, MostrarDiagnostico: true })), /CONFIG INVALIDA/);
assert.match(diagnostic(run(structural, { MostrarDiagnostico: true }, 5, 2)), /GRAFICO INCOMPATIVEL/);
assert.equal(diagnostic(run(structural, { MostrarDiagnostico: true, ModoExibicao: 1 })), 'CVD DIAG | SEQ=10 | CVD=30.00');
console.log('PASS CVD-11: diagnóstico de dados, referência e comparação');

// CVD-12: o preço e os dois osciladores nativos não dependem de agressões.
const prefix = 15;
const publication = prefix + 8;
const defaultRsi = [40, 75, 70, 50, 45, 60, 65, 50, 45];
const defaultBop = [-0.3, 0.7, 0.4, -0.2, -0.3, 0.2, 0.4, 0, -0.2];

function oscillatorFixture({ prices = high, flow = cvd, rsi = defaultRsi, bop = defaultBop,
  warmup = prefix, mirror = false } = {}) {
  const bars = fixture([...Array(warmup).fill(prices[0]), ...prices],
    [...Array(warmup).fill(flow[0]), ...flow], 5, mirror);
  bars.forEach((bar, index) => {
    const i = Math.max(0, index - warmup);
    bar[11] = mirror ? 100 - rsi[i] : rsi[i];
    bar[12] = mirror ? -bop[i] : bop[i];
  });
  return bars;
}

const rsiInputs = { HabilitarCVD: false, HabilitarRSI: true };
const bopInputs = { HabilitarCVD: false, HabilitarBalancaPoder: true };
const allInputs = { HabilitarCVD: true, HabilitarRSI: true, HabilitarBalancaPoder: true };
const onlyRsi = oscillatorFixture();
onlyRsi.forEach((bar) => { bar[8] = 0; bar[9] = 0; });
const rsiSignal = { bar: publication, label: 'RSI DIV BAIXA | 75.00 > 65.00' };
const bopSignal = { bar: publication, label: 'BOP DIV BAIXA | 0.7000 > 0.4000' };
const cvdSignal = { bar: publication, label: 'CVD DIV BAIXA | 100.00 > 80.00' };
const rsiResult = run(onlyRsi, rsiInputs);
assert.deepEqual(signals(rsiResult.calls), [rsiSignal]);
assert.deepEqual(rsiResult.terminal.nativeCalls, onlyRsi.map(() => ['rsi', 14, 0]));
console.log('PASS CVD-12: o RSI emite sua própria divergência sem dados de agressão');

const bopResult = run(onlyRsi, bopInputs);
assert.deepEqual(signals(bopResult.calls), [bopSignal]);
assert.deepEqual(bopResult.terminal.nativeCalls, onlyRsi.map(() => ['balanceofpower', 14, 0]));
assert.ok(run(onlyRsi, { ...rsiInputs, PeriodoRSI: 9, TipoRSI: 1 }).terminal.nativeCalls.every((call) => call[1] === 9 && call[2] === 1));
assert.ok(run(onlyRsi, { ...bopInputs, PeriodoBOP: 9, TipoMediaBOP: 2 }).terminal.nativeCalls.every((call) => call[1] === 9 && call[2] === 2));
const oscillatorBars = oscillatorFixture();
const simultaneous = run(oscillatorBars, allInputs);
const allSignal = { bar: publication, label: 'CVD + RSI + BOP DIV BAIXA | CVD 100.00 > 80.00 | RSI 75.00 > 65.00 | BOP 0.7000 > 0.4000' };
assert.deepEqual(signals(simultaneous.calls), [allSignal]);
assert.equal(segments(simultaneous.calls).length, 1);
assert.deepEqual(segments(simultaneous.calls)[0].args.slice(0, 4), [110, 120, day, day]);
for (const [params, label] of [
  [{ ...allInputs, HabilitarBalancaPoder: false }, 'CVD + RSI DIV BAIXA | CVD 100.00 > 80.00 | RSI 75.00 > 65.00'],
  [{ ...allInputs, HabilitarRSI: false }, 'CVD + BOP DIV BAIXA | CVD 100.00 > 80.00 | BOP 0.7000 > 0.4000'],
  [{ ...allInputs, HabilitarCVD: false }, 'RSI + BOP DIV BAIXA | RSI 75.00 > 65.00 | BOP 0.7000 > 0.4000'],
]) {
  assert.deepEqual(signals(run(oscillatorBars, params).calls), [{ bar: publication, label }]);
}
assert.deepEqual(signals(run(onlyRsi, allInputs).calls), [{ bar: publication, label: 'RSI + BOP DIV BAIXA | RSI 75.00 > 65.00 | BOP 0.7000 > 0.4000' }]);
assert.deepEqual(signals(run(oscillatorBars, { ...rsiInputs, TipoCVD: 9 }).calls), [rsiSignal]);
assert.deepEqual(signals(run(oscillatorBars, { ...allInputs, HabilitarBalancaPoder: false, PeriodoRSI: 0 }).calls), [cvdSignal]);
assert.deepEqual(signals(run(oscillatorBars, { ...allInputs, HabilitarRSI: false, TipoMediaBOP: 4 }).calls), [cvdSignal]);
assert.deepEqual(signals(run(oscillatorBars, { ...allInputs, HabilitarCVD: false, HabilitarRSI: false, HabilitarBalancaPoder: false }).calls), []);
const noSources = run(oscillatorBars, { HabilitarCVD: false });
assert.deepEqual(noSources.terminal.nativeCalls, []);
assert.ok(noSources.calls.every((drawing) => drawing.some(([name]) => name === 'noplot')));
console.log('PASS CVD-12/14: BOP, parâmetros nativos, seleção das fontes, combinação e linhas sem duplicação');

assert.equal(program.inputs.detectaraltista, true);
assert.equal(program.inputs.habilitarcvd, true);
assert.equal(program.inputs.habilitarrsi, false);
assert.equal(program.inputs.habilitarbalancapoder, false);
assert.equal(program.inputs.periodorsi, 14);
assert.equal(program.inputs.tiporsi, 0);
assert.equal(program.inputs.periodobop, 14);
assert.equal(program.inputs.tipomediabop, 0);
const bullOscillators = oscillatorFixture({ mirror: true });
assert.deepEqual(signals(run(bullOscillators, { ...allInputs, DetectarAltista: program.inputs.detectaraltista }).calls), [{
  bar: publication, label: 'CVD + RSI + BOP DIV ALTA | CVD -100.00 < -80.00 | RSI 25.00 < 35.00 | BOP -0.7000 < -0.4000',
}]);
assert.deepEqual(signals(run(bullOscillators, allInputs).calls), []);
for (const [mode, label, levels] of [
  [2, 'RSI DIV ALTA | 25.00 < 35.00', [25, 35]],
  [3, 'BOP DIV ALTA | -0.7000 < -0.4000', [-0.7, -0.4]],
]) {
  const panel = run(bullOscillators, { ...allInputs, ModoExibicao: mode, DetectarAltista: true });
  assert.deepEqual(signals(panel.calls), [{ bar: publication, label }]);
  assert.deepEqual(segments(panel.calls)[0].args.slice(0, 2), levels);
}
assert.deepEqual(signals(run(oscillatorFixture({ bop: [-0.8, 0, -0.4, -0.7, -0.8, -0.6, -0.4, -0.6, -0.8] }), bopInputs).calls), [{
  bar: publication, label: 'BOP DIV BAIXA | 0.0000 > -0.4000',
}]);
console.log('PASS CVD-04/13: padrões aprovados, alta espelhada e BOP zero e negativo');

for (const [params, signal, firstValue, secondValue, plot] of [
  [{ ...allInputs, ModoExibicao: 1 }, cvdSignal, 100, 80, 40],
  [{ ...allInputs, ModoExibicao: 2 }, rsiSignal, 75, 65, 50],
  [{ ...allInputs, ModoExibicao: 3 }, bopSignal, 0.7, 0.4, 0],
]) {
  const result = run(oscillatorBars, params);
  assert.deepEqual(signals(result.calls), [signal]);
  assert.deepEqual(segments(result.calls)[0].args.slice(0, 4), [firstValue, secondValue, day, day]);
  assert.deepEqual(segments(result.calls)[0].args.slice(11, 13), [1050, 1115]);
  assert.ok(result.calls[publication - 1].some(([name, value]) => name === 'plot' && value === plot));
  assert.ok(result.calls[publication].some(([name]) => name === 'noplot'));
}
assert.ok(run(oscillatorBars, { ModoExibicao: 2 }).calls.every((drawing) => drawing.some(([name]) => name === 'noplot')));
assert.deepEqual(segments(run(oscillatorBars, { ...allInputs, MostrarLinhas: false }).calls), []);
assert.deepEqual(signals(run(oscillatorBars, { ...allInputs, MostrarLinhas: false }).calls), [allSignal]);
console.log('PASS CVD-14: painéis independentes, coordenadas das fontes e opção MostrarLinhas');

// O primeiro preço tem CVD pareado, mas não RSI. No segundo topo o RSI
// forma sua referência. O terceiro topo diverge das duas referências distintas.
const differentReferences = oscillatorFixture({
  prices: [100, 150, 120, 110, 130, 110, 105, 160, 130, 120, 110],
  flow: [0, 100, 70, 30, 40, 20, 10, 80, 40, 30, 20],
  rsi: [50, 50, 50, 50, 75, 50, 45, 65, 40, 30, 20],
  bop: Array(11).fill(0),
});
const distinct = run(differentReferences, { ...allInputs, ModoComparacao: 1 });
assert.deepEqual(signals(distinct.calls), [{ bar: prefix + 10, label: 'CVD + RSI DIV BAIXA | CVD 100.00 > 80.00 | RSI 75.00 > 65.00' }]);
assert.deepEqual(segments(distinct.calls).map(({ args }) => args.slice(0, 2)), [[150, 160], [130, 160]]);
assert.deepEqual(signals(run(differentReferences, { ...allInputs, ModoComparacao: 0 }).calls), [{ bar: prefix + 10, label: 'RSI DIV BAIXA | 75.00 > 65.00' }]);
console.log('PASS CVD-13/14: referência estrutural por fonte e segmentos de preços distintos');

for (const params of [rsiInputs, bopInputs]) {
  assert.deepEqual(signals(run(oscillatorBars, { ...params, ToleranciaBarras: 0 }).calls), []);
  assert.deepEqual(signals(run(oscillatorFixture({ warmup: 0 }), params).calls), []);
  for (const mutate of [
    (bars) => bars.slice(prefix + 4).forEach((bar) => { bar[4] += 1; }),
    (bars) => { bars[prefix + 4][5] += 1; },
    (bars) => { bars[prefix + 4][1] = 1; },
    (bars) => { bars[prefix + 6][11] = 101; bars[prefix + 6][12] = 2; },
  ]) {
    const bars = oscillatorFixture();
    mutate(bars);
    assert.deepEqual(signals(run(bars, params).calls), []);
  }
}
const invalidRsi = oscillatorFixture();
invalidRsi[prefix + 4][11] = 101;
assert.deepEqual(signals(run(invalidRsi, allInputs).calls), [{ bar: publication, label: 'CVD + BOP DIV BAIXA | CVD 100.00 > 80.00 | BOP 0.7000 > 0.4000' }]);
assert.deepEqual(signals(run(oscillatorFixture({ rsi: [40, 75, 70, 50, 45, 60, 75, 50, 45] }), rsiInputs).calls), []);
assert.deepEqual(signals(run(oscillatorFixture({ bop: [-0.3, 0.7, 0.4, -0.2, -0.3, 0.4, 0.4, 0, -0.2] }), bopInputs).calls), []);
const repeatedSource = [0, 20, 100, 40, 30, 80, 60, 40, 20];
const competingPivots = oscillatorFixture({
  prices: [100, 110, 100, 120, 100, 130, 100, 95, 90], flow: repeatedSource,
  rsi: repeatedSource.map((value) => 30 + value / 2), bop: repeatedSource.map((value) => value / 100),
});
assert.deepEqual(signals(run(competingPivots, rsiInputs).calls), []);
assert.deepEqual(signals(run(competingPivots, bopInputs).calls), []);
console.log('PASS CVD-13: tolerância, aquecimento, fronteiras, valores inválidos, empate e platô');

const liveOscillators = oscillatorFixture();
const liveAll = run(liveOscillators, allInputs);
const visible = liveAll.calls.at(-1);
assert.deepEqual(signals(run(liveOscillators.slice(0, -1), allInputs).calls), []);
liveOscillators.at(-1)[1] = 99999;
liveOscillators.at(-1)[8] = 0;
liveOscillators.at(-1)[9] = 0;
liveOscillators.at(-1)[10] = -30000;
liveOscillators.at(-1)[11] = 99;
liveOscillators.at(-1)[12] = -1;
assert.deepEqual(liveAll.terminal.step(publication, true), visible);
assert.deepEqual(run(liveOscillators, allInputs).calls, liveAll.calls);
const oscillatorReplay = boot(liveOscillators, allInputs);
liveOscillators.forEach((_, i) => assert.deepEqual(oscillatorReplay.step(i, true), liveAll.calls[i]));
assert.ok(run(oscillatorBars, { ...allInputs, ModoExibicao: 2, MostrarDiagnostico: true }).calls.at(-1)
  .some(([name, text]) => name === 'plottext' && text.startsWith('RSI DIAG | SEQ=')));
console.log('PASS CVD-15: publicação causal, repetição durante ticks, recarga e Replay local');
