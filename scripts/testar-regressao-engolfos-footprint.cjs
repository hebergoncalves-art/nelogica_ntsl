'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Reutiliza o interpretador NTSL local com OHLC, agressão e saídas gráficas simuladas.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start);
const { compile, runtime } = new Function('assert', `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const source = readFileSync(join(__dirname, '..', 'src/indicadores/engolfos-footprint.ntsl'));
const program = compile(source);

const flowClasses = ['DeltaSpread', 'Triplo', 'DeltaPosDivergencia', 'SpreadPosDivergencia', 'DivergenciaAcumulado'];
const priceClasses = ['Drible', 'InsideBar'];
const allClasses = [...flowClasses, ...priceClasses];
const removed = ['DeltaVolume', 'DivergenciaDoisDeltas', 'Reteste', 'LiquidityGrab',
  'Deslocamento', 'EngolfoCorpo', 'PinBar'];

function enabled(classes, extra = {}) {
  return {
    ...Object.fromEntries(allClasses.map((name) => ['Habilitar' + name, classes.includes(name)])),
    ...extra,
  };
}

function bar(open, high, low, close, delta = null, quantity = 100) {
  const buy = delta === null ? 0 : 10 + Math.max(0, delta);
  const sell = delta === null ? 0 : 10 + Math.max(0, -delta);
  return [open, high, low, close, 1261218, 0, quantity, quantity, buy, sell];
}

function timed(bars, period = 5) {
  return bars.map((entry, i) => {
    const minute = 570 + i * period;
    return [...entry.slice(0, 5), entry[5] || Math.floor(minute / 60) * 100 + minute % 60, ...entry.slice(6)];
  });
}

function mirror(bars) {
  return bars.map(([o, h, l, c, date, time, volume, quantity, buy, sell]) =>
    [300 - o, 300 - l, 300 - h, 300 - c, date, time, volume, quantity, sell, buy]);
}

function boot(data, inputs = {}, period = 5, graph = 1, selectedProgram = program) {
  const bars = timed(data, period);
  const model = runtime(selectedProgram, bars, inputs);
  const get = model.get.bind(model);
  const call = model.call.bind(model);
  let index = 0;
  model.get = (name, lag = 0) => {
    if (name === 'agressionvolbuy') return bars[index - lag]?.[8] ?? 0;
    if (name === 'agressionvolsell') return bars[index - lag]?.[9] ?? 0;
    return get(name, lag);
  };
  model.call = (name, args) => {
    if (name === 'graphicinterval') return graph;
    if (name === 'graphicoffset') return period;
    return call(name, args);
  };
  return { step(i, last) { index = i; return model.step(i, last); } };
}

function run(bars, inputs, period, graph, selectedProgram) {
  const terminal = boot(bars, inputs, period, graph, selectedProgram);
  return bars.map((_, i) => terminal.step(i, i === bars.length - 1));
}

const rgb = (r, g, b) => r + 256 * g + 65536 * b;
const colors = {
  continuationBuy: rgb(115, 152, 255), continuationSell: rgb(234, 203, 88),
  breakoutBuy: rgb(167, 232, 176), breakoutSell: rgb(223, 174, 100),
  conflict: rgb(161, 161, 170),
  tripleBuy: rgb(49, 214, 92), tripleSell: rgb(240, 82, 82),
  doubleBuy: rgb(57, 189, 248), doubleSell: rgb(245, 158, 66),
  postBuy: rgb(181, 161, 255), postSell: rgb(230, 106, 182),
  divergenceBuy: rgb(83, 216, 196), divergenceSell: rgb(248, 150, 183),
};

function expectSignal(trace, index, label, color, side = 1) {
  assert.deepEqual(trace[index], [
    ['paintbar', color], ['plottext', label, color, side === 1 ? 0 : 2, 8],
  ], 'barra ' + index + ': ' + label);
}

function expectPair(bars, inputs, index, label, buyColor, sellColor, period = 5, side = 1) {
  expectSignal(run(bars, inputs, period), index, label, side === 1 ? buyColor : sellColor, side);
  expectSignal(run(mirror(bars), inputs, period), index, label, side === 1 ? sellColor : buyColor, -side);
}

function expectNone(bars, inputs, index, period = 5, graph = 1) {
  assert.deepEqual(run(bars, inputs, period, graph)[index], [], 'barra ' + index + ' deve manter a cor original');
}

const successor = bar(110, 111, 109, 110);

// Os parâmetros das sete classes removidas saem da interface.
assert.deepEqual(Object.keys(program.inputs).filter((name) => name.startsWith('habilitar')).sort(),
  allClasses.map((name) => ('Habilitar' + name).toLowerCase()).sort());
for (const name of removed) {
  assert.ok(!Object.hasOwn(program.inputs, ('Cor' + name + 'Compra').toLowerCase()), name);
  assert.ok(!Object.hasOwn(program.inputs, ('Cor' + name + 'Venda').toLowerCase()), name);
}

// Drible invertido: mantendo a sequência original, publicar o lado contrário.
const dribbleSetup = [bar(100, 106, 99, 105), bar(105, 111, 104, 110),
  bar(110, 116, 109, 115), bar(115, 121, 114, 120), bar(120, 121, 116, 117)];
const dribbleBreak = bar(117, 123, 116, 122);
const dribble = [...dribbleSetup, dribbleBreak, successor];
const classicDribble = enabled(['Drible']);
const confirmedDribble = enabled(['Drible'], { ModoDrible: 2 });
expectPair(dribble, classicDribble, 4, 'DV', colors.continuationBuy, colors.continuationSell, 5, -1);
expectPair(dribble, confirmedDribble, 5, 'DV', colors.continuationBuy, colors.continuationSell, 5, -1);
expectPair(dribble, classicDribble, 4, 'DV', colors.continuationBuy, colors.continuationSell, 1, -1);
expectPair(dribble, confirmedDribble, 5, 'DV', colors.continuationBuy, colors.continuationSell, 15, -1);
expectNone(dribble, confirmedDribble, 4);
expectNone(dribble.slice(0, 5), classicDribble, 4);
expectNone(dribble, { ...classicDribble, ModoDrible: 0 }, 4);
expectNone([dribbleSetup[0], bar(104, 111, 103, 110), ...dribbleSetup.slice(2), successor], classicDribble, 4);
expectNone([...dribbleSetup.slice(0, 3), bar(115, 121, 114, 115), dribbleSetup[4], successor], classicDribble, 4);
expectNone([...dribbleSetup, bar(117, 120, 114, 115), dribbleBreak, successor], confirmedDribble, 6);
const waitingDribble = bar(117, 120, 116, 118);
expectPair([...dribbleSetup, waitingDribble, waitingDribble, dribbleBreak, successor], confirmedDribble,
  7, 'DV', colors.continuationBuy, colors.continuationSell, 5, -1);
expectNone([...dribbleSetup, waitingDribble, waitingDribble, waitingDribble, dribbleBreak, successor], confirmedDribble, 8);
const gapDribble = timed([...dribbleSetup, successor]);
gapDribble[3][5] = 952;
expectNone(gapDribble, classicDribble, 4);
expectSignal(run(dribble, { ...classicDribble, CorDribleVenda: 123456 }), 4, 'DV', 123456, -1);
expectSignal(run(mirror(dribble), { ...classicDribble, CorDribleCompra: 654321 }), 4, 'DV', 654321);
expectNone(dribble, { ...classicDribble, CorDribleVenda: -2 }, 4);

// Inside Bar mantém rompimento direcional, mãe congelada e expiração.
const mother = bar(105, 110, 100, 106);
const inside = bar(106, 108, 102, 105);
const nested = bar(105, 107, 103, 106);
const insideBreak = bar(105, 112, 103, 111);
const ib = [mother, inside, insideBreak, successor];
const ibParams = enabled(['InsideBar']);
expectPair(ib, ibParams, 2, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectPair(ib, ibParams, 2, 'IB', colors.breakoutBuy, colors.breakoutSell, 1);
expectPair(ib, ibParams, 2, 'IB', colors.breakoutBuy, colors.breakoutSell, 15);
expectPair([mother, inside, nested, insideBreak, successor], ibParams, 3, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectNone([mother, inside, nested, bar(105, 109, 104, 108), successor], ibParams, 3);
expectNone([mother, inside, bar(105, 112, 99, 111), insideBreak, successor], ibParams, 2);
expectNone([mother, inside, bar(105, 112, 99, 111), insideBreak, successor], ibParams, 3);
expectNone(ib, { ...ibParams, PrazoInside: 0 }, 2);
const waiting = bar(105, 109, 101, 106);
expectPair([mother, inside, waiting, waiting, insideBreak, successor], ibParams, 4, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectNone([mother, inside, waiting, waiting, waiting, insideBreak, successor], ibParams, 5);
expectNone(ib, ibParams, 2, 5, 2);

// As cinco classes de fluxo restantes, incluindo as restrições de cinco minutos.
const noAverage = enabled(flowClasses, { PeriodoMediaDelta: 0 });
const isolatedAverage = enabled(flowClasses, { PeriodoMediaDelta: 6 });
const triple = [bar(110, 111, 104, 105, -100, 100), bar(104, 114, 103, 112, 200, 150), successor];
const spread = [triple[0], bar(104, 114, 103, 112, 200, 100), successor];
const volume = [triple[0], bar(104, 114, 103, 109, 200, 150), successor];
const average = Array.from({ length: 6 }, (_, i) => bar(103, 110, 100, 105, i % 2 === 0 ? 10 : -10));
const spd = [...average, bar(110, 111, 104, 105, 60), bar(104, 114, 103, 112, 30), successor];
const dpd = [...average, bar(100, 110, 99, 108, -5), bar(108, 111, 107, 109, 30, 150), successor];
const cvd = [bar(105, 107, 103, 104, -20), bar(104, 106, 100, 103, -30),
  bar(103, 105, 102, 104, 50), bar(104, 105, 101, 103, 20),
  bar(103, 104, 95, 100, 10), bar(100, 103, 98, 102, 10), successor];
const flowFixtures = [
  [triple, noAverage, 1, 'TRI', 'Triplo', colors.tripleBuy, colors.tripleSell],
  [spread, noAverage, 1, 'DES', 'DeltaSpread', colors.doubleBuy, colors.doubleSell],
  [spd, isolatedAverage, 7, 'SPD', 'SpreadPosDivergencia', colors.postBuy, colors.postSell],
  [dpd, isolatedAverage, 7, 'DPD', 'DeltaPosDivergencia', colors.postBuy, colors.postSell],
  [cvd, enabled(flowClasses, { PeriodoMediaDelta: 0, BarrasPivoFluxo: 1 }), 5, 'CVD', 'DivergenciaAcumulado', colors.divergenceBuy, colors.divergenceSell],
];
for (const [bars, inputs, index, label, name, buyColor, sellColor] of flowFixtures) {
  expectPair(bars, inputs, index, label, buyColor, sellColor);
  expectSignal(run(bars, { ...inputs, ['Cor' + name + 'Compra']: 123456 }), index, label, 123456);
  expectSignal(run(mirror(bars), { ...inputs, ['Cor' + name + 'Venda']: 654321 }), index, label, 654321, -1);
  expectNone(bars, { ...inputs, ['Cor' + name + 'Compra']: -2 }, index);
  expectNone(mirror(bars), { ...inputs, ['Cor' + name + 'Venda']: -2 }, index);
  for (const period of [1, 2, 3, 10, 15]) {
    if (name === 'Triplo' || name === 'DeltaPosDivergencia') {
      expectNone(bars, inputs, index, period);
      expectNone(mirror(bars), inputs, index, period);
    } else {
      expectPair(bars, inputs, index, label, buyColor, sellColor, period);
    }
  }
}
expectNone(triple, noAverage, 1, 5, 2);
expectNone(volume, noAverage, 1);
expectPair([...average, ...triple], isolatedAverage, 7, 'TRI', colors.tripleBuy, colors.tripleSell);
expectNone([...average, bar(110, 111, 104, 105, -10), triple[1], successor], isolatedAverage, 7);
expectNone([...average, bar(110, 111, 104, 105, -5), bar(104, 114, 103, 112, 10, 150), successor], isolatedAverage, 7);
expectNone([...average.slice(1), ...triple], isolatedAverage, 6);
expectPair([bar(110, 111, 104, 105, -100, 0), triple[1], successor], noAverage, 1,
  'DES', colors.doubleBuy, colors.doubleSell);
expectNone([bar(0, 0, 0, 0, -100), triple[1], successor], noAverage, 1);
expectNone([bar(110, 111, 104, 105), triple[1], successor], noAverage, 1);
expectNone([triple[0], bar(104, 114, 103, 112, 100, 150), successor], noAverage, 1);
expectNone([triple[0], bar(104, 114, 103, 111, 200, 100), successor], noAverage, 1);
expectPair(dpd, { ...isolatedAverage, ConfirmacaoPosDivergencia: 1 }, 7, 'DPD', colors.postBuy, colors.postSell);
expectNone(dpd, { ...isolatedAverage, ConfirmacaoPosDivergencia: 2 }, 7);
expectNone(spd, noAverage, 7);
const gapFlow = timed(triple);
gapFlow[1][5] = 941;
expectNone(gapFlow, noAverage, 1);
expectNone([...cvd.slice(0, 3), bar(104, 105, 101, 103), ...cvd.slice(4)],
  enabled(flowClasses, { PeriodoMediaDelta: 0, BarrasPivoFluxo: 1 }), 5);

// Os padrões retirados, em isolamentos, deixam de publicar e de influenciar a seleção.
const oldD2 = [bar(101, 104, 100, 103, 5), bar(104, 106, 103, 105, 8), bar(105, 109, 104, 108, -1), successor];
const localBottom = [bar(103, 106, 102, 104), bar(104, 105, 100, 103), bar(103, 107, 102, 106)];
const formerGrab = [...localBottom, bar(106, 108, 99, 100), successor];
const oldPin = [...localBottom, bar(108, 110, 101, 109), successor];
const oldEngulf = [bar(110, 112, 104, 105), bar(104, 112, 103, 111), successor];
const oldDisplacement = [...Array.from({ length: 20 }, () => bar(104, 110, 100, 106)),
  bar(100, 116, 99, 115), successor];
const oldRetest = [bar(103, 106, 100, 104, 10), bar(103, 106, 100, 104, -10),
  bar(103, 106, 100, 104, 10), bar(103, 106, 100, 104, -10), bar(103, 106, 100, 104, 10),
  bar(104, 110, 102, 107, -10), bar(107, 108, 104, 106, 10),
  bar(106, 114, 105, 113, 30), bar(113, 115, 109, 112, 0), successor];
for (const [bars, index, extra] of [[volume, 1, { PeriodoMediaDelta: 0 }], [oldD2, 2, {}],
  [oldRetest, 8, { PeriodoMediaDelta: 6 }], [formerGrab, 3, {}], [oldDisplacement, 20, {}],
  [oldEngulf, 1, {}], [oldPin, 3, {}]]) {
  const inputs = enabled([], { BarrasPivoFluxo: 1, ...extra });
  expectNone(bars, inputs, index);
  expectNone(mirror(bars), inputs, index);
}
expectNone(oldD2, noAverage, 2);

// Confluência com fluxo ativo na direção publicada ou com delta forte e quantidade.
const ibTriple = [bar(105, 110, 100, 106, 0), bar(107, 108, 102, 103, -100),
  bar(103, 112, 103, 111, 200, 150), successor];
const hybridIB = enabled(['InsideBar', 'Triplo'], { PeriodoMediaDelta: 0 });
expectPair(ibTriple, hybridIB, 2, 'IB+', colors.breakoutBuy, colors.breakoutSell);
expectPair(ibTriple, hybridIB, 2, 'IB', colors.breakoutBuy, colors.breakoutSell, 1);
expectPair(ibTriple, { ...hybridIB, HabilitarTriplo: false }, 2, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectPair(ibTriple, { ...hybridIB, HabilitarInsideBar: false }, 2, 'TRI', colors.tripleBuy, colors.tripleSell);
const expanded = [...average, bar(105, 110, 100, 106, 10), bar(107, 108, 102, 103, 5),
  bar(103, 112, 103, 111, 30, 150), successor];
const expandedInputs = enabled(['InsideBar'], { PeriodoMediaDelta: 6 });
expectPair(expanded, expandedInputs, 8, 'IB+', colors.breakoutBuy, colors.breakoutSell);
expectPair([...expanded.slice(0, 8), bar(103, 112, 103, 111, 30, 100), successor], expandedInputs,
  8, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectPair([...expanded.slice(0, 8), bar(103, 112, 103, 111, 10, 150), successor], expandedInputs,
  8, 'IB', colors.breakoutBuy, colors.breakoutSell);
expectPair(expanded, { ...expandedInputs, PeriodoMediaDelta: 0 }, 8, 'IB', colors.breakoutBuy, colors.breakoutSell);

// A direção invertida do Drible governa a confluência, o conflito e a cor.
const dribbleSell = [...dribbleSetup.slice(0, 3), bar(115, 121, 114, 120, 100),
  bar(120, 121, 111, 112, -200, 150), successor];
const hybridDribble = enabled(['Drible', 'Triplo'], { PeriodoMediaDelta: 0 });
expectPair(dribbleSell, hybridDribble, 4, 'DV+', colors.continuationBuy, colors.continuationSell, 5, -1);
expectPair(dribbleSell, hybridDribble, 4, 'DV', colors.continuationBuy, colors.continuationSell, 1, -1);
const dribbleConflict = [...dribbleSetup.slice(0, 4), bar(120, 121, 116, 117, -100),
  bar(117, 123, 116, 122, 200, 150), successor];
const hybridConfirmed = { ...hybridDribble, ModoDrible: 2 };
expectSignal(run(dribbleConflict, hybridConfirmed), 5, 'CONFLITO', colors.conflict, 0);
expectSignal(run(mirror(dribbleConflict), { ...hybridConfirmed, MostrarRotulos: false }), 5, 'CONFLITO', colors.conflict, 0);
expectPair(dribbleConflict, { ...hybridConfirmed, HabilitarTriplo: false }, 5, 'DV',
  colors.continuationBuy, colors.continuationSell, 5, -1);
expectPair(dribbleConflict, hybridConfirmed, 5, 'DV', colors.continuationBuy, colors.continuationSell, 15, -1);
const dribbleOldD2 = [...dribbleSetup.slice(0, 2), bar(110, 116, 109, 115, -5),
  bar(115, 121, 114, 120, -8), bar(120, 121, 116, 117, 1), successor];
expectPair(dribbleOldD2, { PeriodoMediaDelta: 0, HabilitarInsideBar: false }, 4, 'DV',
  colors.continuationBuy, colors.continuationSell, 5, -1);

// As sete chaves individuais, as cores e os rótulos opcionais.
const priceFixtures = [
  [dribble, classicDribble, 4, 'DV', 'Drible', colors.continuationBuy, colors.continuationSell, -1],
  [ib, ibParams, 2, 'IB', 'InsideBar', colors.breakoutBuy, colors.breakoutSell, 1],
];
for (const [bars, inputs, index, label, name, buyColor, sellColor, side = 1] of [...flowFixtures, ...priceFixtures]) {
  assert.ok(program.inputs[('Habilitar' + name).toLowerCase()]);
  const isolated = { ...inputs, ...enabled([name]) };
  expectPair(bars, isolated, index, label, buyColor, sellColor, 5, side);
  expectNone(bars, { ...isolated, ['Habilitar' + name]: false }, index);
  expectNone(mirror(bars), { ...isolated, ['Habilitar' + name]: false }, index);
}
assert.deepEqual(run(ib, { ...ibParams, MostrarRotulos: false })[2], [['paintbar', colors.breakoutBuy]]);
assert.deepEqual(run(ib, { ...ibParams, TamanhoFonteRotulo: 2 })[2][1], ['plottext', 'IB', colors.breakoutBuy, 0, 5]);

// Histórico e replay simulados com reavaliação do candle fechado.
for (const [bars, inputs, period = 5] of [[dribble, classicDribble], [dribble, confirmedDribble, 15],
  [ib, ibParams], [expanded, expandedInputs], [dribbleConflict, hybridConfirmed],
  ...flowFixtures.map(([bars, inputs]) => [bars, inputs])]) {
  const historical = run(bars, inputs, period);
  assert.deepEqual(run(bars, inputs, period), historical);
  const terminal = boot(bars, inputs, period);
  assert.deepEqual(terminal.step(0, true), []);
  for (let i = 1; i < bars.length; i++) {
    assert.deepEqual(terminal.step(i - 1, false), historical[i - 1]);
    assert.deepEqual(terminal.step(i - 1, false), historical[i - 1]);
    assert.deepEqual(terminal.step(i, true), []);
  }
}

// O arquivo exportado usa a classificação direcional da regra e silencia conflitos.
if (process.argv[2]) {
  const alarm = compile(readFileSync(process.argv[2]));
  for (const [bars, inputs, period = 5] of [
    [ibTriple, hybridIB], [dribble, confirmedDribble], [dribbleConflict, hybridConfirmed],
    [dribbleConflict, hybridConfirmed, 15], [dribble, { ...classicDribble, HabilitarDrible: false }],
    [dribble, { ...classicDribble, CorDribleVenda: colors.conflict }],
    [triple, noAverage, 1], [dpd, isolatedAverage, 15],
    ...flowFixtures.map(([bars, inputs]) => [bars, inputs]),
    ...priceFixtures.map(([bars, inputs]) => [bars, inputs]),
  ]) {
    const visual = run(bars, inputs, period);
    const terminal = boot(bars, inputs, period, 1, alarm);
    assert.deepEqual(terminal.step(0, true), []);
    for (let i = 1; i < bars.length; i++) {
      assert.deepEqual(terminal.step(i - 1, false), []);
      const calls = terminal.step(i, true);
      const paint = visual[i - 1].find(([name]) => name === 'paintbar');
      const conflict = visual[i - 1].some(([name, label]) => name === 'plottext' && label === 'CONFLITO');
      assert.deepEqual(calls, paint && !conflict ? [['alert', paint[1]]] : []);
      assert.deepEqual(terminal.step(i, true), []);
    }
    assert.deepEqual(run(bars, inputs, period, 1, alarm).flat(), [], 'carga inicial silenciosa');
  }
  console.log('Alarme exportado: direção invertida do Drible, período, conflito e paridade passaram.');
}

console.log('Revisão: sete sinais restantes, remoção, filtro de 5 minutos, Drible invertido, confluência e replay passaram.');
