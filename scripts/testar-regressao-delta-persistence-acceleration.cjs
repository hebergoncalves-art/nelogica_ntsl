'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
// Usa o mesmo interpretador NTSL empregado pelas outras regressões do projeto.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start, 'Interpretador NTSL local não encontrado');
const { compile, runtime } = new Function('assert',
  `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const program = compile(readFileSync(join(root, 'src/indicadores/delta-persistence-acceleration.ntsl')));

const day = 1261218;
const rgb = (r, g, b) => r + g * 256 + b * 65536;

function candle(buy, sell, minute = 570, date = day) {
  return [135000, 135050, 134950, 135000, date,
    Math.floor(minute / 60) * 100 + minute % 60, 0, buy + sell, buy, sell];
}

function sequence(pairs, period = 5) {
  return pairs.map(([buy, sell], i) => candle(buy, sell, 570 + i * period));
}

function repeat(pair, n = 3) {
  return Array.from({ length: n }, () => pair);
}

function boot(bars, inputs = {}, period = 5, graph = 1, tick = 5) {
  const model = runtime(program, bars, inputs, tick);
  const nativeCalls = [];
  const get = model.get.bind(model);
  const call = model.call.bind(model);
  let index = 0;
  let plotTypes;
  model.get = (name, lag = 0) => {
    if (name === 'agressionvolbuy') return bars[index - lag]?.[8] ?? 0;
    if (name === 'agressionvolsell') return bars[index - lag]?.[9] ?? 0;
    return get(name, lag);
  };
  model.call = (name, args) => {
    if (name === 'graphicinterval') return graph;
    if (name === 'graphicoffset') return period;
    if (name === 'balanceofpower') {
      nativeCalls.push([name, ...args]);
      if (bars[index][10] !== undefined) return bars[index][10];
      const window = bars.slice(Math.max(0, index - args[0] + 1), index + 1);
      return window.reduce((sum, [open, high, low, close]) =>
        sum + (high > low ? (close - open) / (high - low) : 0), 0) / window.length;
    }
    if (name === 'setplottype') {
      plotTypes.push([name, ...args]);
      return 0;
    }
    return call(name, args);
  };
  return {
    nativeCalls,
    step(i, last) {
      index = i;
      plotTypes = [];
      return [...model.step(i, last), ...plotTypes];
    },
  };
}

function run(bars, inputs = {}, period = 5, graph = 1, tick = 5) {
  const terminal = boot(bars, inputs, period, graph, tick);
  const calls = bars.map((_, i) => terminal.step(i, i === bars.length - 1));
  return { terminal, calls, bars, closed: bars.length - 2 };
}

function fixture(pairs, inputs = {}, period = 5, graph = 1) {
  return run(sequence([...pairs, [50, 50]], period), inputs, period, graph);
}

function bopFixture(previous, recent, ba, br, move, inputs = {}, n = 3) {
  const bars = sequence([...repeat(previous, n), ...repeat(recent, n), [50, 50]]);
  for (let i = 0; i < 2 * n; i++) {
    bars[i][10] = i < n ? ba : br;
    if (i >= n) {
      const close = 135000 + 5 * Math.round(move * (i - n + 1) / n);
      bars[i][1] = Math.max(bars[i][1], close);
      bars[i][2] = Math.min(bars[i][2], close);
      bars[i][3] = close;
    }
  }
  return run(bars, { HabilitarBalancaPoder: true, JanelaCandles: n, ...inputs });
}

function bopRow(result, index = result.closed) {
  const line = panel(result.calls.at(-1)).find((text) => text.startsWith(`${stamp(result.bars[index])} | `));
  assert.ok(line, `Linha BOP ausente: ${stamp(result.bars[index])}`);
  const [bop, dbop, move, reading, confirmation] = line.split(' | ').slice(9);
  return { bop, dbop, move, reading, confirmation };
}

function bopMarkers(calls) {
  return calls.filter(([name, label]) => name === 'plottext' && label !== '0');
}

function panel(calls) {
  return calls.flatMap((call) => {
    if (call[0] === 'linesegment') return [call[6]];
    if (call[0] === 'horizontallinecustom') return [call[5]];
    return [];
  });
}

function stamp(bar) {
  return `${bar[4] + 19000000}T${String(bar[5]).padStart(4, '0')}`;
}

function row(result, index = result.closed) {
  const time = stamp(result.bars[index]);
  const line = panel(result.calls.at(-1)).find((text) => text.startsWith(`${time} | `));
  assert.ok(line, `Linha ausente: ${time}\n${panel(result.calls.at(-1)).join('\n')}`);
  const [date, close, dom, pressure, persistence, cadence, dp, dcad, state] = line.split(' | ');
  return { date, close, dom, pressure, persistence, cadence, dp, dcad, state };
}

function details(result, prefix) {
  const line = panel(result.calls.at(-1)).find((text) => text.startsWith(`${prefix} | `));
  assert.ok(line, `Diagnóstico ausente: ${prefix}`);
  return Object.fromEntries(line.split(' | ').slice(1).map((field) => field.split('=')));
}

function expectPlot(calls, value, color) {
  assert.ok(calls.some(([name, plot]) => name === 'plot' && Math.abs(plot - value) < 1e-8), JSON.stringify(calls));
  assert.ok(calls.some(([name, plot, type]) => name === 'setplottype' && plot === 1 && type === 1));
  if (color !== undefined) {
    assert.ok(calls.some(([name, index, ink]) => name === 'setplotcolor' && index === 1 && ink === color));
  }
}

function expectNoPlot(calls) {
  assert.ok(calls.some(([name, index]) => name === 'noplot' && index === 1));
  assert.ok(!calls.some(([name]) => name === 'plot'));
}

const cases = [];
function test(name, fn) { cases.push([name, fn]); }

test('DPA-01 e DPA-06 — janela recente, espelhamento e aquecimento', () => {
  for (const [pair, dom, pressure, cadence] of [
    [[65, 35], 'C', '+30.00', '+30.0000'],
    [[35, 65], 'V', '-30.00', '-30.0000'],
  ]) {
    const result = fixture(repeat(pair));
    const latest = row(result);
    assert.deepEqual([latest.dom, latest.pressure, latest.persistence, latest.cadence, latest.state],
      [dom, pressure, '100.00', cadence, 'AQUECIMENTO']);
    assert.deepEqual([latest.dp, latest.dcad], ['NA', 'NA']);
    assert.equal(row(result, 1).pressure, 'NA');
    expectNoPlot(result.calls[0]);
    expectNoPlot(result.calls[1]);
    expectPlot(result.calls[2], Number(pressure), rgb(103, 120, 140));
    expectNoPlot(result.calls[3]);
  }
});

test('DPA-01 e DPA-02 — agregados, maioria, neutralidade e limites inclusivos', () => {
  const fixtures = [
    { pairs: repeat([65, 35]), pressure: '+30.00', cadence: '+30.0000', persistence: '100.00', dom: 'C', saldo: '+90.0000', volume: '300.0000' },
    { pairs: [[75, 25], [75, 25], [50, 50]], pressure: '+33.33', cadence: '+33.3333', persistence: '66.67', dom: 'C', saldo: '+100.0000', volume: '300.0000' },
    { pairs: [[200, 0], [0, 20], [0, 20]], pressure: '+66.67', cadence: '+53.3333', persistence: '33.33', dom: 'MISTA', saldo: '+160.0000', volume: '240.0000' },
    { pairs: [[75, 25], [25, 75], [50, 50]], pressure: '0.00', cadence: '0.0000', persistence: 'NA', dom: 'NEUTRA', saldo: '0.0000', volume: '300.0000' },
    { pairs: repeat([52, 48]), pressure: '+4.00', cadence: '+4.0000', persistence: '100.00', dom: 'MISTA', saldo: '+12.0000', volume: '300.0000' },
  ];
  for (const entry of fixtures) {
    for (const side of [1, -1]) {
      const pairs = side === 1 ? entry.pairs : entry.pairs.map(([buy, sell]) => [sell, buy]);
      const result = fixture(pairs);
      const latest = row(result);
      const signed = (value) => side === -1 && value.startsWith('+') ? `-${value.slice(1)}` : value;
      assert.deepEqual([latest.pressure, latest.cadence, latest.persistence, latest.dom],
        [signed(entry.pressure), signed(entry.cadence), entry.persistence, entry.dom === 'C' && side === -1 ? 'V' : entry.dom]);
      const rec = details(result, 'REC');
      assert.deepEqual([rec.S, rec.T, rec.N], [signed(entry.saldo), entry.volume, '3']);
      if (entry.dom === 'NEUTRA') {
        assert.ok(result.calls[result.closed].some(([name, label]) => name === 'plottext' && label === '0'));
      }
    }
  }
  const edge = fixture([...repeat([90, 10]), ...repeat([15, 85], 2)], { JanelaCandles: 5 });
  assert.deepEqual([row(edge).pressure, row(edge).persistence, row(edge).dom], ['+20.00', '60.00', 'C']);
  const stricter = fixture([...repeat([90, 10]), ...repeat([15, 85], 2)], { JanelaCandles: 5, MinPersistenciaPct: 60.01 });
  assert.equal(row(stricter).dom, 'MISTA');
  const weaker = fixture(repeat([59.99, 40.01]));
  assert.equal(row(weaker).dom, 'MISTA');
  const oneSided = fixture(repeat([0, 10]));
  assert.deepEqual([row(oneSided).pressure, row(oneSided).dom], ['-100.00', 'V']);
});

test('DPA-06 e DPA-07 — validade, lacunas, sessões e parâmetros', () => {
  const bars = sequence(repeat([65, 35], 6));
  bars.push(candle(65, 35, 610)); // última barra anterior 09:55, lacuna até 10:10
  bars.push(candle(65, 35, 615), candle(65, 35, 620), candle(50, 50, 625));
  const gapped = run(bars);
  assert.equal(row(gapped, 6).state, 'AQUECIMENTO');
  assert.equal(row(gapped, 6).pressure, 'NA');
  assert.equal(row(gapped, 7).pressure, 'NA');
  assert.equal(row(gapped).pressure, '+30.00');
  assert.deepEqual([details(gapped, 'DIAG').SEQ, details(gapped, 'ANT').N], ['3', '0']);
  const gapStart = run(bars.slice(0, 8));
  assert.equal(details(gapStart, 'DIAG').REINICIO, 'LACUNA');
  const nextDay = run([...sequence(repeat([65, 35], 4)), candle(65, 35, 570, day + 1), candle(50, 50, 575, day + 1)]);
  assert.deepEqual([row(nextDay).state, details(nextDay, 'DIAG').SEQ, details(nextDay, 'DIAG').REINICIO],
    ['AQUECIMENTO', '1', 'SESSAO']);
  for (const pair of [[0, 0], [-1, 20]]) {
    const result = fixture([...repeat([65, 35]), pair]);
    assert.deepEqual([row(result).state, row(result).pressure, details(result, 'DIAG').MOTIVO, details(result, 'DIAG').SEQ],
      ['INDISPONIVEL', 'NA', 'SEM_AGRESSAO', '0']);
    expectNoPlot(result.calls[result.closed]);
    const next = fixture([...repeat([65, 35]), pair, [65, 35]]);
    assert.deepEqual([row(next).state, details(next, 'DIAG').SEQ, details(next, 'DIAG').REINICIO],
      ['AQUECIMENTO', '1', 'DADOS']);
  }
  for (const inputs of [
    { JanelaCandles: 1 }, { JanelaCandles: 51 }, { JanelaCandles: 2.5 },
    { MinPersistenciaPct: 50 }, { MinPersistenciaPct: 101 }, { MinPressaoPct: 0 }, { MinPressaoPct: 101 },
    { MinVariacaoPressaoPP: 0 }, { MinVariacaoPressaoPP: 101 },
    { MinVariacaoCadenciaPct: 0 }, { MinVariacaoCadenciaPct: 101 },
  ]) {
    const result = fixture(repeat([65, 35], 6), inputs);
    assert.equal(details(result, 'DIAG').MOTIVO, 'CONFIG_INVALIDA');
    assert.equal(row(result).state, 'INDISPONIVEL');
    expectNoPlot(result.calls[result.closed]);
    assert.ok(result.calls[result.closed].some(([name, index]) => name === 'noplot' && index === 2));
  }
  for (const [period, graph] of [[15, 1], [5, 2]]) {
    const result = fixture(repeat([65, 35], 6), {}, period, graph);
    assert.equal(details(result, 'DIAG').MOTIVO, 'PERIODO_INCOMPATIVEL');
    expectNoPlot(result.calls[result.closed]);
  }
  const oneMinute = fixture(repeat([65, 35]), {}, 1);
  assert.equal(row(oneMinute).cadence, '+30.0000');
  for (const n of [2, 50]) {
    const result = fixture(repeat([65, 35], n), { JanelaCandles: n });
    assert.equal(row(result).pressure, '+30.00');
    assert.equal(details(result, 'REC').N, String(n));
  }
  const invalidTime = sequence([[65, 35], [65, 35], [65, 35], [50, 50]]);
  invalidTime[2][5] = 960;
  const invalid = run(invalidTime);
  assert.equal(details(invalid, 'DIAG').MOTIVO, 'SEM_HORARIO');
  assert.ok(panel(invalid.calls.at(-1)).some((line) => line.startsWith('NA | 135000.00 | NA | NA')));
  const invalidDate = sequence(repeat([65, 35], 5));
  invalidDate[2][4] = 0;
  const afterInvalidDate = run(invalidDate);
  assert.equal(details(afterInvalidDate, 'DIAG').SEQ, '1');
  assert.equal(details(afterInvalidDate, 'DIAG').REINICIO, 'DADOS');
  assert.ok(panel(afterInvalidDate.calls.at(-1)).some((line) => line.startsWith('NA | 135000.00 | NA | NA')));
  const invalidPriority = run(invalidTime, { JanelaCandles: 1 }, 15);
  assert.equal(details(invalidPriority, 'DIAG').MOTIVO, 'CONFIG_INVALIDA');
  const invalidPrice = sequence([[65, 35], [65, 35], [65, 35], [50, 50]]);
  invalidPrice[2][1] = 134999;
  const price = run(invalidPrice);
  assert.deepEqual([row(price).close, row(price).pressure, details(price, 'DIAG').CLOSE_OK], ['NA', '+30.00', 'NAO']);
});

test('DPA-03 e DPA-04 — nove combinações híbridas, espelhamento e limites', () => {
  for (const [pair, dp, dcad, state, color] of [
    [[75, 25], '+20.00', '+66.67', 'ACEL_CONF', rgb(49, 214, 92)],
    [[45, 15], '+20.00', '0.00', 'ACEL_PARC', rgb(230, 208, 60)],
    [[78, 42], '0.00', '+20.00', 'ACEL_PARC', rgb(230, 208, 60)],
    [[65, 35], '0.00', '0.00', 'ESTAVEL', rgb(146, 153, 164)],
    [[60, 40], '-10.00', '-33.33', 'DESAC_CONF', rgb(240, 82, 82)],
    [[90, 60], '-10.00', '0.00', 'DESAC_PARC', rgb(255, 160, 64)],
    [[52, 28], '0.00', '-20.00', 'DESAC_PARC', rgb(255, 160, 64)],
    [[30, 10], '+20.00', '-33.33', 'DIVERGENCIA', rgb(176, 116, 255)],
    [[120, 80], '-10.00', '+33.33', 'DIVERGENCIA', rgb(176, 116, 255)],
  ]) {
    for (const side of [1, -1]) {
      const pairs = [...repeat([65, 35]), ...repeat(pair)].map(([buy, sell]) => side === 1 ? [buy, sell] : [sell, buy]);
      const result = fixture(pairs);
      const latest = row(result);
      assert.deepEqual([latest.dp, latest.dcad, latest.state], [dp, dcad, state], JSON.stringify(pairs));
      assert.equal(latest.dom, side === 1 ? 'C' : 'V');
      assert.deepEqual([details(result, 'ANT').N, details(result, 'ANT').P], ['3', side === 1 ? '+30.00' : '-30.00']);
      expectPlot(result.calls[result.closed], Number(latest.pressure), color);
    }
  }
  for (const side of [1, -1]) {
    const pairs = [...repeat([350, 150]), ...repeat([650, 350])].map(([buy, sell]) => side === 1 ? [buy, sell] : [sell, buy]);
    const result = fixture(pairs);
    assert.deepEqual([row(result).dp, row(result).dcad, row(result).state], ['-10.00', '+50.00', 'DIVERGENCIA']);
    assert.equal(details(result, 'DIAG').DCAD, '+100.0000');
  }
});

test('DPA-03 — limiares antes do arredondamento da telemetria', () => {
  for (const [pair, dp, dcad, state] of [
    [[69.999, 30.001], '+10.00', '+33.33', 'ACEL_PARC'],
    [[70, 30], '+10.00', '+33.33', 'ACEL_CONF'],
    [[70.001, 29.999], '+10.00', '+33.34', 'ACEL_CONF'],
    [[77.9999, 42.0001], '-0.00', '+20.00', 'ESTAVEL'],
    [[78, 42], '0.00', '+20.00', 'ACEL_PARC'],
    [[78.0001, 41.9999], '+0.00', '+20.00', 'ACEL_PARC'],
  ]) {
    const pairs = [...repeat([65, 35]), ...repeat(pair)];
    const result = fixture(pairs);
    assert.deepEqual([row(result).dp, row(result).dcad, row(result).state], [dp, dcad, state]);
    const seller = fixture(pairs.map(([buy, sell]) => [sell, buy]));
    assert.deepEqual([row(seller).dp, row(seller).dcad, row(seller).state], [dp, dcad, state]);
  }
  const small = fixture([...repeat([65, 35]), ...repeat([62, 38])], {
    MinVariacaoPressaoPP: 6, MinVariacaoCadenciaPct: 20,
  });
  assert.deepEqual([row(small).dp, row(small).dcad, row(small).state], ['-6.00', '-20.00', 'DESAC_CONF']);
});

test('DPA-05 — início, inversão, perda e ausência de persistência', () => {
  for (const [previous, current, dom, state, color] of [
    [[50, 50], [65, 35], 'C', 'INICIO', rgb(45, 210, 205)],
    [[52, 48], [35, 65], 'V', 'INICIO', rgb(45, 210, 205)],
    [[65, 35], [35, 65], 'V', 'INVERSAO', rgb(75, 135, 245)],
    [[35, 65], [65, 35], 'C', 'INVERSAO', rgb(75, 135, 245)],
    [[65, 35], [50, 50], 'NEUTRA', 'PERDA_PERSISTENCIA', rgb(180, 120, 75)],
    [[35, 65], [52, 48], 'MISTA', 'PERDA_PERSISTENCIA', rgb(180, 120, 75)],
    [[50, 50], [52, 48], 'MISTA', 'SEM_PERSISTENCIA', rgb(205, 205, 205)],
    [[52, 48], [50, 50], 'NEUTRA', 'SEM_PERSISTENCIA', rgb(205, 205, 205)],
    [[50, 50], [50, 50], 'NEUTRA', 'SEM_PERSISTENCIA', rgb(205, 205, 205)],
  ]) {
    const result = fixture([...repeat(previous), ...repeat(current)]);
    const latest = row(result);
    assert.deepEqual([latest.dom, latest.state, latest.dp, latest.dcad], [dom, state, 'NA', 'NA']);
    assert.equal(details(result, 'DIAG').MOTIVO, 'OK');
    assert.equal(details(result, 'DIAG').DCAD, 'NA');
    expectPlot(result.calls[result.closed], Number(latest.pressure), color);
  }
});

test('DPA-06 e DPA-07 — janelas consecutivas móveis e limites completos de N', () => {
  const pairs = [...repeat([65, 35]), ...repeat([75, 25], 6)];
  const result = fixture(pairs);
  assert.deepEqual([row(result, 4).state, row(result, 4).dp], ['AQUECIMENTO', 'NA']);
  assert.deepEqual([row(result, 5).state, row(result, 5).dp, row(result, 5).dcad], ['ACEL_CONF', '+20.00', '+66.67']);
  assert.deepEqual([row(result, 6).state, row(result, 6).dp, row(result, 6).dcad], ['ACEL_CONF', '+13.33', '+36.36']);
  assert.deepEqual([row(result, 7).state, row(result, 7).dp, row(result, 7).dcad], ['ESTAVEL', '+6.67', '+15.38']);
  assert.deepEqual([row(result, 8).state, row(result, 8).dp, row(result, 8).dcad], ['ESTAVEL', '0.00', '0.00']);
  assert.deepEqual([details(result, 'REC').S, details(result, 'ANT').S], ['+150.0000', '+150.0000']);
  for (const [n, period] of [[2, 5], [50, 1]]) {
    const full = fixture([...repeat([65, 35], n), ...repeat([75, 25], n)], { JanelaCandles: n }, period);
    assert.deepEqual([row(full).state, row(full).dp, row(full).dcad], ['ACEL_CONF', '+20.00', '+66.67']);
    assert.deepEqual([details(full, 'REC').N, details(full, 'ANT').N, details(full, 'DIAG').SEQ],
      [String(n), String(n), String(2 * n)]);
    assert.equal(row(full, full.closed - 1).state, 'AQUECIMENTO');
  }
  const afterGap = sequence(repeat([65, 35], 6));
  afterGap.push(...repeat([75, 25], 6).map(([buy, sell], i) => candle(buy, sell, 610 + i * 5)));
  afterGap.push(candle(50, 50, 640));
  const gap = run(afterGap);
  assert.equal(row(gap, gap.closed - 1).state, 'AQUECIMENTO');
  assert.deepEqual([row(gap).state, details(gap, 'ANT').P, details(gap, 'DIAG').SEQ], ['ESTAVEL', '+50.00', '6']);
});

test('DPA-08 — barra fechada, ticks, reavaliação, recarga e Replay simulado', () => {
  const result = fixture([...repeat([65, 35]), ...repeat([75, 25])]);
  const { calls, terminal, bars, closed } = result;
  const last = closed + 1;
  const expected = panel(calls[last]);
  expectNoPlot(calls[last]);
  assert.equal(expected.filter((line) => /^\d{8}T\d{4} \|/.test(line)).length, 5);
  assert.ok(!expected.some((line) => line.startsWith(`${stamp(bars[last])} | `)));

  // Alterações do candle em formação não podem modificar as cinco linhas fechadas.
  bars[last][8] = 100000;
  bars[last][9] = 0;
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(terminal.step(closed, false), calls[closed]);
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(panel(run(bars).calls.at(-1)), expected);

  const replay = boot(bars);
  for (let index = 0; index < bars.length; index++) {
    if (index > 0) assert.deepEqual(replay.step(index - 1, false), calls[index - 1]);
    const open = replay.step(index, true);
    expectNoPlot(open);
    if (index === last) assert.deepEqual(panel(open), expected);
  }

  bars.push(candle(50, 50, 570 + bars.length * 5));
  expectPlot(terminal.step(last, false), 99.9001996007984);
  const next = terminal.step(last + 1, true);
  assert.equal(panel(next)[2].split(' | ')[0], stamp(bars[last]));
  assert.deepEqual(panel(next), panel(run(bars).calls.at(-1)));
});

test('DPA-09 e DPA-10 — interface, diagnóstico, histórico curto e modos de painel', () => {
  const pairs = [...repeat([350, 150]), ...repeat([650, 350])];
  const result = fixture(pairs);
  const last = result.calls.at(-1);
  const lines = panel(last);
  assert.equal(lines.length, 11);
  assert.equal(lines[0], `DELTA_PERSISTENCE_ACCELERATION_V1 | ATIVO=WIN | PER=5 MIN | EST=FECHADO | PUB=${stamp(result.bars.at(-1))}`);
  assert.equal(lines[1], 'DATA/HORA | CLOSE | DOM | P_PCT | PERS_PCT | CAD | DP_PP | DCAD_PCT | EST');
  assert.deepEqual(lines.slice(2, 7).map((line) => line.split(' | ')[0]), result.bars.slice(1, 6).reverse().map(stamp));
  assert.equal(lines[2], `${stamp(result.bars[5])} | 135000.00 | C | +30.00 | 100.00 | +300.0000 | -10.00 | +50.00 | DIVERGENCIA`);
  assert.deepEqual(details(result, 'REC'), {
    C: '1950.0000', V: '1050.0000', S: '+900.0000', T: '3000.0000', P: '+30.00', Q: '100.00', F: '+300.0000', DOM: 'C', N: '3',
  });
  assert.deepEqual(details(result, 'ANT'), {
    C: '1050.0000', V: '450.0000', S: '+600.0000', T: '1500.0000', P: '+40.00', Q: '100.00', F: '+200.0000', DOM: 'C', N: '3',
  });
  assert.deepEqual(details(result, 'DIAG'), {
    C: '650.0000', V: '350.0000', SEQ: '6', REINICIO: 'NA', DCAD: '+100.0000', MOTIVO: 'OK', CLOSE_OK: 'SIM',
  });
  assert.deepEqual(details(result, 'LIMITES'), { N: '3', PERS_MIN: '60.00', P_MIN: '20.00', DP_MIN: '10.00', DCAD_MIN: '20.00' });
  assert.ok(result.calls[result.closed].some(([name, value]) => name === 'plot2' && value === 0));
  const segments = last.filter(([name]) => name === 'linesegment');
  const anchor = last.find(([name]) => name === 'plot3')[1];
  assert.ok(anchor > segments[0][1]);
  assert.ok(segments.at(-1)[1] > 40);
  assert.ok(segments.every((segment, index) => index === 0 || segment[1] < segments[index - 1][1]));
  assert.equal(segments.length, 11);

  const hidden = fixture(pairs, { MostrarPainel: false }).calls;
  assert.deepEqual(hidden.slice(0, -1), result.calls.slice(0, -1));
  assert.deepEqual(panel(hidden.at(-1)), []);
  assert.ok(hidden.at(-1).some(([name, plot]) => name === 'noplot' && plot === 3));
  const alternative = fixture(pairs, { ModoDesenhoPainel: 1 });
  assert.deepEqual(panel(alternative.calls.at(-1)), lines);
  const fontSmall = fixture(pairs, { TamanhoFontePainel: 1, RecuoPainelBarras: 0, CorCabecalhoPainel: 255, CorTextoPainel: 0 });
  const small = fontSmall.calls.at(-1).filter(([name]) => name === 'linesegment');
  assert.deepEqual([small[0][7], small[1][7], small[0][10], small[0][12]], [255, 0, 8, result.bars.at(-2)[5]]);
  const fontLarge = fixture(pairs, { TamanhoFontePainel: 100, RecuoPainelBarras: 999 });
  const large = fontLarge.calls.at(-1).filter(([name]) => name === 'linesegment');
  assert.deepEqual([large[0][10], large[0][12]], [18, result.bars[0][5]]);
  const empty = run([candle(65, 35)]);
  const emptyLines = panel(empty.calls.at(-1));
  assert.equal(emptyLines.length, 11);
  assert.equal(emptyLines.slice(2, 7).filter((line) => line === 'NA | NA | NA | NA | NA | NA | NA | NA | SEM_HISTORICO').length, 5);
  assert.equal(details(empty, 'DIAG').MOTIVO, 'SEM_HISTORICO');
  assert.equal(details(empty, 'REC').N, 'NA');
  assert.equal(row(fixture([[50, 50]])).state, 'AQUECIMENTO');
});

test('DPA-BOP-01 e 16 — leitura nativa sincronizada e continuidade compradora', () => {
  const result = bopFixture([620, 380], [700, 300], 0.18, 0.32, 24);
  assert.equal(row(result).state, 'ACEL_CONF');
  assert.deepEqual(bopRow(result), { bop: '+0.3200', dbop: '+0.1400', move: '+24.00', reading: 'CONT_C', confirmation: 'SIM' });
  assert.equal(details(result, 'BOP DIAG').BOP_ANT, '+0.1800');
  assert.equal(details(result, 'BOP DIAG').MOTIVO, 'OK');
  assert.deepEqual(result.terminal.nativeCalls, result.bars.map(() => ['balanceofpower', 3, 0]));
  assert.deepEqual(bopRow(result, 4), { bop: 'NA', dbop: 'NA', move: 'NA', reading: 'NA', confirmation: 'NA' });
  expectPlot(result.calls[result.closed], 40, rgb(49, 214, 92));
});

test('DPA-BOP-18 — marcador complementar na transição, sem repetição nem barra aberta', () => {
  const bars = sequence(repeat([650, 350], 11));
  bars.forEach((bar, i) => {
    bar[0] = 135000 + i * 5;
    bar[1] = bar[0] + 20;
    bar[2] = bar[0] - 5;
    bar[3] = bar[0] + 5;
    bar[10] = 0.2;
  });
  const result = run(bars, { HabilitarBalancaPoder: true });
  assert.deepEqual(result.calls.flatMap(bopMarkers).map((call) => call[1]), ['CONT C']);
  assert.equal(bopMarkers(result.calls[5])[0][2], rgb(49, 214, 92));
  assert.deepEqual(bopMarkers(result.calls.at(-1)), []);
  const hidden = run(bars, { HabilitarBalancaPoder: true, MostrarMarcadoresBOP: false });
  assert.deepEqual(hidden.calls.flatMap(bopMarkers), []);
  assert.deepEqual(bopRow(hidden), bopRow(result));
  const panelHidden = run(bars, { HabilitarBalancaPoder: true, MostrarPainel: false });
  assert.deepEqual(panelHidden.calls.flatMap(bopMarkers), result.calls.flatMap(bopMarkers));
  assert.deepEqual(panel(panelHidden.calls.at(-1)), []);
});

test('DPA-BOP-01 a 10 — casos numéricos do plano e espelhos', () => {
  const examples = [
    [[620, 380], [700, 300], .18, .32, 24, 'ACEL_CONF', 'CONT', 'SIM', 'CONT', rgb(49, 214, 92)],
    [[650, 350], [650, 350], .32, .24, 4, 'ESTAVEL', 'CONT', 'SIM', 'CONT', rgb(49, 214, 92)],
    [[700, 300], [625, 375], .34, .19, 10, 'DESAC_CONF', 'DESAC', 'PARCIAL'],
    [[700, 300], [625, 375], .34, .08, 0, 'DESAC_CONF', 'DESAC', 'SIM', 'DESAC', rgb(255, 160, 64)],
    [[675, 325], [570, 430], .31, .08, 14, 'PERDA_PERSISTENCIA', 'PERDA', 'PARCIAL'],
    [[675, 325], [570, 430], .31, .08, -3, 'PERDA_PERSISTENCIA', 'PERDA', 'SIM', 'PERDA', rgb(255, 160, 64)],
    [[635, 365], [690, 310], .29, -.15, -8, 'ACEL_CONF', 'CONT', 'DESACORDO', 'DESACORDO', rgb(176, 116, 255)],
    [[680, 320], [340, 660], .26, -.23, -20, 'INVERSAO', 'INV', 'SIM', 'INV', rgb(240, 82, 82)],
    [[680, 320], [340, 660], .26, .13, 6, 'INVERSAO', 'INV', 'DESACORDO', 'DESACORDO', rgb(176, 116, 255)],
  ];
  for (const [pa, pr, ba, br, move, state, family, confirmation, label, color] of examples) {
    for (const sign of [1, -1]) {
      const previous = sign === 1 ? pa : [...pa].reverse();
      const recent = sign === 1 ? pr : [...pr].reverse();
      const side = (family === 'INV' ? -sign : sign) === 1 ? 'C' : 'V';
      const result = bopFixture(previous, recent, sign * ba, sign * br, sign * move);
      assert.equal(row(result).state, state);
      assert.equal(bopRow(result).reading, `${family}_${side}`);
      assert.equal(bopRow(result).confirmation, confirmation);
      const marker = bopMarkers(result.calls[result.closed]);
      if (label) {
        assert.equal(marker.length, 1);
        const ink = ['CONT', 'INV'].includes(label) ? (side === 'C' ? rgb(49, 214, 92) : rgb(240, 82, 82)) : color;
        assert.deepEqual(marker[0].slice(1, 3), [`${label} ${side}`, ink]);
      } else assert.deepEqual(marker, []);
    }
  }
});

test('DPA-BOP-11 a 13 — matrizes completas em compra/venda e início, sem dominância ou divergência interna', () => {
  const directions = [0.2, 0, -0.2];
  const moves = [3, 0, -3];
  const expected = [
    ['SIM', 'PARCIAL', 'DESACORDO'],
    ['PARCIAL', 'SEM', 'DESACORDO'],
    ['DESACORDO', 'DESACORDO', 'DESACORDO'],
  ];
  for (const side of [1, -1]) {
    const dominant = side === 1 ? [650, 350] : [350, 650];
    const opposite = [...dominant].reverse();
    const suffix = side === 1 ? 'C' : 'V';
    for (const [family, previous] of [['CONT', dominant], ['INV', opposite], ['INICIO', [500, 500]]]) {
      directions.forEach((bop, i) => moves.forEach((move, j) => {
        const result = bopFixture(previous, dominant, side * 0.2, side * bop, side * move);
        assert.equal(bopRow(result).reading, `${family}_${suffix}`);
        assert.equal(bopRow(result).confirmation, expected[i][j]);
        if (family === 'INICIO') assert.deepEqual(bopMarkers(result.calls[result.closed]), []);
      }));
    }
    const strong = side === 1 ? [700, 300] : [300, 700];
    for (const [family, recent] of [
      ['DESAC', side === 1 ? [625, 375] : [375, 625]],
      ['PERDA', side === 1 ? [550, 450] : [450, 550]],
    ]) {
      for (const [br, move, confirmation] of [[.05, 0, 'SIM'], [.05, 3, 'PARCIAL'], [.31, 0, 'PARCIAL'], [.31, 3, 'SEM']]) {
        const result = bopFixture(strong, recent, side * .30, side * br, side * move);
        assert.equal(bopRow(result).reading, `${family}_${suffix}`);
        assert.equal(bopRow(result).confirmation, confirmation);
      }
    }
  }
  const mixed = bopFixture([510, 490], [500, 500], .25, -.2, -3);
  assert.deepEqual(bopRow(mixed), { bop: '-0.2000', dbop: 'NA', move: '-3.00', reading: 'SEM_DOM', confirmation: 'NA' });
  const divergent = bopFixture([350, 150], [650, 350], .2, .3, 3);
  assert.equal(row(divergent).state, 'DIVERGENCIA');
  assert.equal(bopRow(divergent).confirmation, 'SIM');
  const inversionPreceded = bopFixture([680, 320], [340, 660], -.23, -.25, -3);
  assert.equal(bopRow(inversionPreceded).confirmation, 'SIM');
  assert.equal(details(inversionPreceded, 'BOP DIAG').LADO_ANT, 'V');
});

test('DPA-BOP-14 — força, variação e movimento nos limites inclusivos', () => {
  for (const side of [1, -1]) {
    const pair = side === 1 ? [650, 350] : [350, 650];
    const exact = bopFixture(pair, pair, side * .05, side * .10, side * 2);
    assert.equal(bopRow(exact).confirmation, 'SIM');
    assert.equal(details(exact, 'BOP DIAG').EVOL, 'FORTALECE');
    const weak = bopFixture(pair, pair, side * .15, side * .10, side * 2);
    assert.equal(details(weak, 'BOP DIAG').EVOL, 'ENFRAQUECE');
    const adjacent = bopFixture(pair, pair, side * .14999, side * .10, side * 2);
    assert.equal(details(adjacent, 'BOP DIAG').EVOL, 'ESTAVEL');
    const below = bopFixture(pair, pair, side * .01, side * .09999, side);
    assert.equal(bopRow(below).confirmation, 'SEM');
    const extreme = bopFixture(pair, pair, -side, side, side * 2);
    assert.equal(bopRow(extreme).dbop, '+2.0000');
    assert.equal(bopRow(extreme).confirmation, 'SIM');
    const doji = bopFixture(pair, pair, side * .20, 0, 0);
    assert.equal(bopRow(doji).bop, '0.0000');
    assert.equal(bopRow(doji).confirmation, 'SEM');
  }
});

test('DPA-BOP-15 a 17 — dados indisponíveis, reinícios e modo desativado', () => {
  const base = bopFixture([650, 350], [650, 350], .2, .3, 3);
  const enabled = { HabilitarBalancaPoder: true };
  const disabled = run(base.bars);
  const invalidOff = run(base.bars, { MinForcaBOP: 0, MinVariacaoBOP: 3, MinAvancoPrecoTicks: .5 });
  assert.deepEqual(invalidOff.calls, disabled.calls);
  assert.deepEqual(disabled.terminal.nativeCalls, []);
  for (const args of [{ MinForcaBOP: 0 }, { MinForcaBOP: 1.1 }, { MinVariacaoBOP: 0 }, { MinVariacaoBOP: 2.1 }, { MinAvancoPrecoTicks: .5 }]) {
    const result = run(base.bars, { ...enabled, ...args });
    assert.equal(details(result, 'BOP DIAG').MOTIVO, 'CONFIG_BOP_INVALIDA');
    assert.equal(bopRow(result).confirmation, 'NA');
    assert.equal(row(result).state, row(disabled).state);
    assert.deepEqual(result.terminal.nativeCalls, []);
  }
  const noTick = run(base.bars, enabled, 5, 1, 0);
  assert.equal(details(noTick, 'BOP DIAG').MOTIVO, 'SEM_TICK');
  assert.equal(bopRow(noTick).bop, '+0.3000');
  assert.equal(bopRow(noTick).move, 'NA');
  assert.equal(bopRow(noTick).confirmation, 'NA');
  for (const index of [2, 5]) {
    const invalid = base.bars.map((bar) => [...bar]);
    invalid[index][10] = 1.2;
    const result = run(invalid, enabled);
    assert.equal(details(result, 'BOP DIAG').MOTIVO, 'BOP_INVALIDO');
    assert.equal(bopRow(result).confirmation, 'NA');
    assert.equal(row(result).state, 'ESTAVEL');
  }
  for (const [index, flat, reason] of [[5, true, 'AMPLITUDE_ZERO'], [5, false, 'OHLC_INVALIDO'], [2, true, 'AQUECIMENTO_PRECO']]) {
    const invalid = base.bars.map((bar) => [...bar]);
    if (flat) invalid[index].splice(0, 4, 135000, 135000, 135000, 135000);
    else invalid[index][1] = invalid[index][2] - 1;
    const result = run(invalid, enabled);
    assert.equal(details(result, 'BOP DIAG').MOTIVO, reason);
    assert.equal(bopRow(result).confirmation, 'NA');
    assert.equal(row(result).state, 'ESTAVEL');
  }
  const invalidFlow = base.bars.map((bar) => [...bar]);
  invalidFlow[5][8] = 0;
  invalidFlow[5][9] = 0;
  const flow = run(invalidFlow, enabled);
  assert.equal(details(flow, 'BOP DIAG').MOTIVO, 'BASE_INDISPONIVEL');
  assert.equal(row(flow).state, 'INDISPONIVEL');
  assert.equal(flow.terminal.nativeCalls.length, invalidFlow.length);
  for (const reset of ['SESSAO', 'LACUNA']) {
    const bars = sequence(repeat([650, 350], 12));
    if (reset === 'SESSAO') bars.slice(6).forEach((bar) => { bar[4] += 1; });
    else bars.slice(6).forEach((bar) => { bar[5] += 5; });
    const result = run(bars, enabled);
    assert.equal(bopRow(result, 6).confirmation, 'NA');
    assert.equal(bopRow(result, 10).confirmation, 'NA');
    assert.equal(row(result, 10).state, 'AQUECIMENTO');
  }
  for (const n of [2, 5, 50]) {
    const result = bopFixture([650, 350], [650, 350], .2, .3, 3, {}, n);
    assert.equal(bopRow(result).confirmation, 'SIM');
    assert.equal(bopRow(result, result.closed - 1).confirmation, 'NA');
    assert.ok(result.terminal.nativeCalls.every((args) => args[1] === n && args[2] === 0));
  }
});

test('DPA-BOP-16 — BOP aritmético calculado sobre as janelas OHLC adjacentes, sem dupla média', () => {
  const samples = [.2, .4, -.3, .4, .5, .6, 0];
  const bars = sequence(repeat([650, 350], samples.length), 1);
  let previousClose = 135000;
  samples.forEach((bop, i) => {
    const open = previousClose;
    const close = open + 100 * bop;
    const low = Math.min(open, close) - 10;
    const high = low + 100;
    bars[i].splice(0, 4, open, high, low, close);
    previousClose = close;
  });
  const result = run(bars, { HabilitarBalancaPoder: true }, 1);
  assert.deepEqual(bopRow(result), { bop: '+0.5000', dbop: '+0.4000', move: '+30.00', reading: 'CONT_C', confirmation: 'SIM' });
  assert.equal(details(result, 'BOP DIAG').BOP_ANT, '+0.1000');
  assert.deepEqual(bopMarkers(result.calls[result.closed]).map((call) => call[1]), ['CONT C']);
});

test('DPA-BOP-12 e 18 — inversão qualificada depois da troca de fluxo, zero, Replay e modos de painel', () => {
  const bars = sequence([...repeat([800, 200]), ...repeat([300, 700], 5)]);
  bars.forEach((bar, i) => {
    bar[0] = 135000 - Math.max(0, i - 2) * 5;
    bar[1] = bar[0] + 20;
    bar[2] = bar[0] - 20;
    bar[3] = bar[0];
    bar[10] = i < 6 ? .20 : -.20;
  });
  const inputs = { HabilitarBalancaPoder: true };
  const reference = run(bars, inputs);
  assert.equal(row(reference, 5).state, 'INVERSAO');
  assert.equal(bopRow(reference, 5).confirmation, 'DESACORDO');
  assert.equal(row(reference, 6).state, 'INVERSAO');
  assert.equal(bopRow(reference, 6).confirmation, 'SIM');
  assert.deepEqual(reference.calls.slice(0, -1).flatMap(bopMarkers).map((call) => call[1]), ['DESACORDO V', 'INV V']);
  const lines = panel(reference.calls.at(-1));
  assert.equal(lines.length, 13);
  assert.ok(lines[1].endsWith('BOP | DBOP | MOV_TK | LEIT | CONF'));
  assert.deepEqual(panel(run(bars, { ...inputs, ModoDesenhoPainel: 1 }).calls.at(-1)), lines);
  const segments = reference.calls.at(-1).filter(([name]) => name === 'linesegment');
  assert.ok(segments.every((segment, i) => i === 0 || segment[1] < segments[i - 1][1]));
  const empty = run([candle(650, 350)], inputs);
  assert.equal(panel(empty.calls.at(-1)).length, 13);
  assert.ok(panel(empty.calls.at(-1))[2].endsWith('SEM_HISTORICO | NA | NA | NA | NA | NA'));
  assert.equal(details(empty, 'BOP DIAG').MOTIVO, 'SEM_HISTORICO');

  const terminal = boot(bars, inputs);
  for (let i = 0; i < bars.length; i++) {
    const asOpen = terminal.step(i, true);
    assert.deepEqual(bopMarkers(asOpen), []);
    if (i + 1 < bars.length) assert.deepEqual(terminal.step(i, false), reference.calls[i]);
  }
  const last = bars.length - 1;
  bars[last][10] = 1;
  bars[last][3] = bars[last][1];
  assert.deepEqual(panel(terminal.step(last, true)), lines);
  assert.deepEqual(panel(run(bars, inputs).calls.at(-1)), lines);

  const zero = bopFixture([700, 300], [500, 500], .3, -.2, -3);
  assert.equal(row(zero).pressure, '0.00');
  assert.equal(bopRow(zero).confirmation, 'SIM');
  assert.ok(zero.calls[zero.closed].some(([name, label]) => name === 'plottext' && label === '0'));
  assert.deepEqual(bopMarkers(zero.calls[zero.closed]).map((call) => call[1]), ['PERDA C']);
});

for (const [name, fn] of cases) {
  fn();
  console.log(`PASS ${name}`);
}
console.log(`${cases.length} grupos de regressão executados no simulador NTSL local.`);
