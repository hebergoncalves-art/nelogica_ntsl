'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
// Reutiliza o interpretador NTSL local, sem carregar os casos ou revisões do SMC.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start, 'Interpretador NTSL local não encontrado');
const { compile, runtime, calcDate } = new Function('assert',
  `${simulator.slice(start, end)}\nreturn { compile, runtime, calcDate };`)(assert);
const program = compile(readFileSync(join(root, 'src/indicadores/delta-efficiency.ntsl')));

const green = 49 + 214 * 256 + 92 * 65536;
const red = 240 + 82 * 256 + 82 * 65536;
const gray = 146 + 153 * 256 + 164 * 65536;
const epoch = 1261201;
const day = (offset) => calcDate(epoch, offset);

function candle(date, time, buy, sell, move = 0, open = 10000) {
  const close = open + move;
  return [open, Math.max(open + 50, close), Math.min(open - 50, close), close,
    date, time, 0, buy + sell, buy, sell];
}

function history(period = 5, days = 10) {
  return Array.from({ length: days }, (_, date) => {
    const sameSlot = Array.from({ length: 30 / period }, (_, i) => {
      const time = 930 + i * period;
      return i % 2 === 0 ? candle(day(date), time, 10000, 5000)
        : candle(day(date), time, 5000, 10000);
    });
    const otherSlot = Array.from({ length: 30 / period }, (_, i) =>
      candle(day(date), 1000 + i * period, 100000, 1000));
    return [...sameSlot, ...otherSlot];
  }).flat();
}

function boot(bars, inputs = {}, period = 5, graph = 1) {
  const model = runtime(program, bars, inputs, 5);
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
    if (name === 'setplottype') return 0;
    return call(name, args);
  };
  return {
    step(i, last) { index = i; return model.step(i, last); },
  };
}

function run(bars, inputs = {}, period = 5, graph = 1) {
  const terminal = boot(bars, inputs, period, graph);
  const calls = bars.map((_, i) => terminal.step(i, i === bars.length - 1));
  return { terminal, calls };
}

function panel(calls) {
  return calls.flatMap((call) => {
    if (call[0] === 'linesegment') return [call[6]];
    if (call[0] === 'horizontallinecustom') return [call[5]];
    return [];
  });
}

function row(calls, time) {
  const text = panel(calls).find((line) => line.startsWith(time));
  assert.ok(text, `Linha ausente: ${time}\n${panel(calls).join('\n')}`);
  const [stamp, close, side, delta, pct, intensity, movement, efficiency, state, absorption] = text.split(' | ');
  return { stamp, close, side, delta, pct, intensity, movement, efficiency, state, absorption };
}

function stamp(date, time) {
  return `${date + 19000000}T${String(time).padStart(4, '0')}`;
}

function latestFixture(buy, sell, move, inputs = {}, period = 5) {
  const bars = [...history(period), candle(day(10), 930, buy, sell, move),
    candle(day(10), 930 + period, 1000, 1000)];
  const result = run(bars, inputs, period);
  const index = bars.length - 2;
  return { ...result, bars, index, entry: row(result.calls.at(-1), stamp(day(10), 930)) };
}

function expectScore(calls, score, color) {
  assert.ok(calls.some(([name, value]) => name === 'plot' && Math.abs(value - score) < 1e-9), JSON.stringify(calls));
  assert.ok(calls.some(([name, plot, value]) => name === 'setplotcolor' && plot === 1 && value === color));
}

const cases = [];
function test(name, fn) { cases.push([name, fn]); }

test('DE-01 e DE-02 — leitura simétrica e alinhada', () => {
  for (const [buy, sell, move, side, delta, pct, color] of [
    [20000, 10000, 150, 'C', '+10000.0000', '+33.33', green],
    [10000, 20000, -150, 'V', '-10000.0000', '-33.33', red],
  ]) {
    const { calls, index, entry } = latestFixture(buy, sell, move);
    assert.equal(entry.side, side);
    assert.equal(entry.delta, delta);
    assert.equal(entry.pct, pct);
    assert.equal(entry.intensity, '2.000');
    assert.equal(entry.efficiency, '+0.750');
    assert.equal(entry.state, 'ALTA');
    assert.equal(entry.absorption, 'NAO');
    expectScore(calls[index], 0.75, color);
  }
});

test('DE-03 a DE-05 — baixa eficiência, divergência, zero e neutro', () => {
  for (const [move, expected, label] of [[30, 0.15, 'BAIXA'], [-30, -0.15, 'DIVERGENCIA'], [0, 0, 'BAIXA']]) {
    const { calls, index, entry } = latestFixture(20000, 10000, move);
    assert.equal(Number(entry.efficiency), expected);
    assert.equal(entry.state, label);
    assert.equal(entry.absorption, 'SIM');
    expectScore(calls[index], expected, green);
  }
  const { calls, index, entry } = latestFixture(10000, 10000, 20);
  assert.equal(entry.state, 'NEUTRO');
  assert.equal(entry.efficiency, 'NA');
  assert.equal(entry.absorption, 'NA');
  expectScore(calls[index], 0, gray);
});

test('DE-06 e DE-07 — pressão baixa, dados inválidos e configuração', () => {
  for (const [buy, sell, state, reason, inputs] of [
    [5250, 4750, 'PRESSAO_BAIXA', 'FILTRO_PRESSAO', {}],
    [55000, 45000, 'PRESSAO_BAIXA', 'FILTRO_PRESSAO', {}],
    [0, 0, 'INDISPONIVEL', 'SEM_AGRESSAO', {}],
    [20000, 10000, 'INDISPONIVEL', 'CONFIG_INVALIDA', { IntensidadeMin: 0 }],
  ]) {
    const { calls, index, entry } = latestFixture(buy, sell, 100, inputs);
    assert.equal(entry.state, state);
    assert.equal(entry.efficiency, 'NA');
    assert.ok(calls[index].some(([name, number]) => name === 'noplot' && number === 1));
    assert.ok(panel(calls.at(-1)).some((line) => line.includes(`MOTIVO=${reason}`)));
  }
  const invalid = [...history(), candle(day(10), 930, 20000, 10000, 30), candle(day(10), 935, 1000, 1000)];
  invalid.at(-2)[1] = 9999;
  const invalidPanel = run(invalid).calls.at(-1);
  assert.equal(row(invalidPanel, stamp(day(10), 930)).close, 'NA');
  assert.ok(panel(invalidPanel).some((line) => line.includes('MOTIVO=SEM_PRECO')));
  const flat = [...history(), candle(day(10), 930, 20000, 10000), candle(day(10), 935, 1000, 1000)];
  for (const bar of flat) bar[1] = bar[2] = bar[0];
  const flatPanel = run(flat).calls.at(-1);
  assert.equal(row(flatPanel, stamp(day(10), 930)).efficiency, 'NA');
  assert.ok(panel(flatPanel).some((line) => line.includes('MOTIVO=ATR_INSUF')));
  const oneSide = latestFixture(10000, 0, 150);
  assert.equal(oneSide.entry.pct, '+100.00');
  assert.equal(oneSide.entry.efficiency, '+0.750');
  const missing = latestFixture(-1000, 20000, -30);
  assert.equal(missing.entry.delta, 'NA');
  assert.ok(panel(missing.calls.at(-1)).some((line) => line.includes('MOTIVO=SEM_AGRESSAO')));
});

test('DE-08 — referência do mesmo lado e faixa, mínimo de dias e amostras', () => {
  const bars = [...history(), candle(day(10), 930, 1000000, 1000),
    candle(day(10), 935, 20000, 10000, 30), candle(day(10), 940, 1000, 1000)];
  const { calls } = run(bars);
  assert.equal(row(calls.at(-1), stamp(day(10), 935)).intensity, '2.000');
  assert.ok(panel(calls.at(-1)).some((line) => line.includes('REF=5000.0000') && line.includes('N=30') && line.includes('DIAS=10')));
  const insufficient = [...history(5, 4), candle(day(4), 930, 20000, 10000, 30), candle(day(4), 935, 1000, 1000)];
  const short = run(insufficient).calls.at(-1);
  assert.equal(row(short, stamp(day(4), 930)).state, 'INDISPONIVEL');
  assert.ok(panel(short).some((line) => line.includes('MOTIVO=REF_INSUF')));
  const fourDays = [...history(1, 4), candle(day(4), 930, 20000, 10000, 30), candle(day(4), 931, 1000, 1000)];
  const four = run(fourDays, {}, 1).calls.at(-1);
  assert.ok(panel(four).some((line) => line.includes('N=60') && line.includes('DIAS=4') && line.includes('MOTIVO=REF_INSUF')));
  const fiveDays = [...history(5, 5), candle(day(5), 930, 20000, 10000, 30), candle(day(5), 935, 1000, 1000)];
  const five = run(fiveDays).calls.at(-1);
  assert.ok(panel(five).some((line) => line.includes('N=15') && line.includes('DIAS=5') && line.includes('MOTIVO=REF_INSUF')));
});

test('DE-08 — mediana par/ímpar, exclusão do 11º pregão e referências distintas', () => {
  const previous = history(5, 11);
  for (const bar of previous) {
    if (bar[5] >= 1000) continue;
    const offset = Array.from({ length: 11 }, (_, i) => day(i)).indexOf(bar[4]);
    if (bar[8] > bar[9]) bar[8] = bar[9] + (offset === 0 ? 50000 : offset * 1000);
    else bar[9] = bar[8] + 4000;
  }
  const candidate = candle(day(11), 930, 21000, 10000, 30);
  const next = candle(day(11), 935, 0, 1000);
  const even = run([...previous, candidate, next]).calls.at(-1);
  assert.equal(row(even, stamp(day(11), 930)).intensity, '2.000');
  assert.ok(panel(even).some((line) => line.includes('REF=5500.0000') && line.includes('N=30')));
  // Retirar uma das três amostras de 1000: a observação do meio passa a ser 6000.
  const firstBuy = previous.find((bar) => bar[4] === day(1) && bar[5] === 930);
  firstBuy[8] = firstBuy[9];
  const odd = run([...previous, candidate, next]).calls.at(-1);
  assert.ok(panel(odd).some((line) => line.includes('REF=6000.0000') && line.includes('N=29')));
  const seller = run([...previous, candle(day(11), 930, 10000, 18000, -30), next]).calls.at(-1);
  assert.equal(row(seller, stamp(day(11), 930)).intensity, '2.000');
  assert.ok(panel(seller).some((line) => line.includes('REF=4000.0000')));
});

test('DE-03 e DE-06 — fronteiras inclusivas, eficiência moderada e cap de absorção', () => {
  const minimum = latestFixture(7500, 5000, 25);
  assert.equal(minimum.entry.pct, '+20.00');
  assert.equal(minimum.entry.intensity, '0.500');
  assert.equal(minimum.entry.efficiency, '+0.500');
  assert.equal(minimum.entry.state, 'MODERADA');
  assert.equal(minimum.entry.absorption, 'NAO');
  const boundary = latestFixture(20000, 10000, 50);
  assert.equal(boundary.entry.efficiency, '+0.250');
  assert.equal(boundary.entry.state, 'BAIXA');
  assert.equal(boundary.entry.absorption, 'SIM');
  const displacement = latestFixture(40000, 10000, 100);
  assert.equal(displacement.entry.state, 'BAIXA');
  assert.equal(displacement.entry.absorption, 'NAO');
});

test('DE-09 e DE-10 — cinco fechados, reavaliação, recarga e modos de painel', () => {
  const { terminal, calls, bars, index } = latestFixture(20000, 10000, 30);
  const last = index + 1;
  const expected = panel(calls[last]);
  assert.equal(expected.filter((line) => /^\d{8}T\d{4} \|/.test(line)).length, 5);
  assert.ok(!expected.some((line) => line.startsWith(stamp(day(10), 935))));
  assert.ok(!calls[last].some(([name]) => name === 'plot'));
  bars[last][8] = 500000;
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(terminal.step(index, false), calls[index]);
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(panel(run(bars).calls.at(-1)), expected);
  const replay = boot(bars);
  for (let i = 0; i < bars.length; i++) {
    if (i > 0) assert.deepEqual(replay.step(i - 1, false), calls[i - 1]);
    const open = replay.step(i, true);
    if (i === last) assert.deepEqual(panel(open), expected);
  }
  const hidden = run(bars, { MostrarPainel: false }).calls;
  assert.deepEqual(hidden[index], calls[index]);
  assert.deepEqual(panel(hidden[last]), []);
  assert.ok(hidden[last].some(([name, number]) => name === 'noplot' && number === 3));
  assert.ok(calls[last].some(([name]) => name === 'plot3'));
  const alternative = run(bars, { ModoDesenhoPainel: 1 }).calls;
  assert.deepEqual(panel(alternative[last]), expected);
  const light = run(bars, { CorTextoPainel: 0, CorCabecalhoPainel: 255 }).calls.at(-1);
  assert.equal(light.filter(([name]) => name === 'linesegment')[0][7], 255);
  assert.equal(light.filter(([name]) => name === 'linesegment')[1][7], 0);
  const unsupported = run(bars, {}, 15).calls.at(-1);
  assert.ok(panel(unsupported).some((line) => line.includes('MOTIVO=PERIODO_INCOMPATIVEL')));
  const first = run([bars[0]]).calls.at(-1);
  assert.equal(panel(first).filter((line) => line.includes('SEM_HISTORICO') && !line.startsWith('DIAG')).length, 5);
});

test('DE-11 — gap noturno excluído, lacuna intradiária e 1 minuto', () => {
  const bars = [...history(), candle(day(10), 930, 20000, 10000, 0, 20000),
    candle(day(10), 935, 20000, 10000, 30, 20000), candle(day(10), 940, 1000, 1000, 0, 20000)];
  const { calls } = run(bars);
  assert.equal(row(calls.at(-1), stamp(day(10), 935)).efficiency, '+0.150');
  assert.ok(panel(calls.at(-1)).some((line) => line.includes('ATR=100.0000')));
  bars.at(-2)[5] = 940;
  bars.at(-1)[5] = 945;
  const gapped = run(bars).calls.at(-1);
  assert.equal(row(gapped, stamp(day(10), 940)).state, 'INDISPONIVEL');
  assert.ok(panel(gapped).some((line) => line.includes('MOTIVO=ATR_INSUF')));
  assert.equal(latestFixture(20000, 10000, 150, {}, 1).entry.efficiency, '+0.750');
});

for (const [name, fn] of cases) {
  fn();
  console.log(`PASS ${name}`);
}
console.log(`${cases.length} grupos de regressão executados no simulador NTSL local.`);
