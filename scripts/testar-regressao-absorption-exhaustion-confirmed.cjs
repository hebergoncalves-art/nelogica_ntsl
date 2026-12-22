'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const source = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = source.indexOf('const binary = {');
const end = source.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start, 'Interpretador NTSL local não encontrado');
const { compile, runtime, calcDate } = new Function('assert',
  `${source.slice(start, end)}\nreturn { compile, runtime, calcDate };`)(assert);
const program = compile(readFileSync(join(__dirname, '../src/indicadores/absorption-exhaustion-confirmed.ntsl')));
const day = (offset) => calcDate(1261201, offset);
const date = day(10);
const stamp = (date, time) => `${date + 19000000}T${String(time).padStart(4, '0')}`;
const green = 49 + 214 * 256 + 92 * 65536;
const red = 240 + 82 * 256 + 82 * 65536;

function bar(d, time, buy = 1000, sell = 1000, open = 10000, high = 10050, low = 9950, close = 10000) {
  return [open, high, low, close, d, time, 0, buy + sell, buy, sell];
}

function history(period = 5, days = 10) {
  return Array.from({ length: days }, (_, d) => Array.from({ length: 60 / period }, (_, i) => {
    const minute = 9 * 60 + 30 + i * period;
    const time = Math.floor(minute / 60) * 100 + minute % 60;
    return i % 2 === 0 ? bar(day(d), time, 10000, 5000) : bar(day(d), time, 5000, 10000);
  })).flat();
}

function boot(bars, inputs = {}, period = 5, graph = 1, strategy = program) {
  const model = runtime(strategy, bars, inputs, 5);
  const get = model.get.bind(model);
  const call = model.call.bind(model);
  const nativeCalls = [];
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
    if (name === 'balanceofpower') {
      nativeCalls.push([name, ...args]);
      return bars[index]?.[10] ?? 0;
    }
    return call(name, args);
  };
  return { nativeCalls, step(i, last) { index = i; return model.step(i, last); } };
}

function run(bars, inputs = {}, period = 5, graph = 1, strategy = program) {
  const terminal = boot(bars, inputs, period, graph, strategy);
  const calls = bars.map((_, i) => terminal.step(i, i === bars.length - 1));
  return { terminal, calls, bars };
}

function panel(calls) {
  return calls.flatMap(([name, ...args]) => name === 'linesegment' ? [args[5]]
    : name === 'horizontallinecustom' ? [args[4]] : []);
}

function markers(calls) {
  return calls.filter(([name]) => name === 'plottext').map(([, label, color, position]) => [label, color, position]);
}

function events(calls) {
  return panel(calls).filter((text) => text.startsWith('FIM | ABS | ') || text.startsWith('FIM | EXH | '));
}

function active(calls) {
  return panel(calls).filter((text) => text.startsWith('ATIVO | ') && text.includes(' | CANDIDATO | '));
}

function diagnostic(calls, prefix = 'DIAG | ') {
  const line = panel(calls).find((text) => text.startsWith(prefix));
  assert.ok(line, `Diagnóstico ${prefix} ausente`);
  return line;
}

function fields(line) {
  const [group, type, state, aggression, reaction, candidate, finish, publication, delta, pct, intensity,
    efficiency, fraction, atr, reactionAtr, context, prices, reference, reason] = line.split(' | ');
  return { group, type, state, aggression, reaction, candidate, finish, publication, delta, pct, intensity,
    efficiency, fraction, atr, reactionAtr, context, prices, reference, reason };
}

const mirror = (bars) => bars.map(([o, h, l, c, d, t, v, q, buy, sell]) =>
  [20000 - o, 20000 - l, 20000 - h, 20000 - c, d, t, v, q, sell, buy]);

function absCandidate(time = 930) {
  return bar(date, time, 20000, 10000, 10000, 10050, 9950, 10000);
}

function absReaction(time = 935, price = 9940) {
  return bar(date, time, 1000, 1000, 10000, Math.max(10040, price), Math.min(9940, price), price);
}

function exFixture() {
  return [bar(date, 930), bar(date, 935), bar(date, 940), bar(date, 945),
    bar(date, 950, 20000, 10000, 9960, 10060, 9960, 10040),
    bar(date, 955, 12000, 8000, 10005, 10065, 9965, 10010),
    bar(date, 1000, 1000, 1000, 10010, 10020, 9910, 9955), bar(date, 1005)];
}

const cases = [];
function test(name, fn) { cases.push([name, fn]); }

test('AE-03/05/08 — candidato ABS e reação posterior compradora', () => {
  const candidate = bar(date, 930, 10000, 20000, 10020, 10035, 9990, 10000);
  const reaction = bar(date, 935, 1000, 1000, 10000, 10060, 9960, 10040);
  const successor = bar(date, 940);
  const pending = run([...history(), candidate, reaction]);
  assert.equal(active(pending.calls.at(-1)).length, 1);
  assert.ok(active(pending.calls.at(-1))[0].includes(`ABS | CANDIDATO | V | C | ${stamp(date, 930)}`));
  assert.deepEqual(markers(pending.calls.at(-1)), []);
  const confirmed = run([...history(), candidate, reaction, successor]);
  assert.deepEqual(markers(confirmed.calls.at(-2)), [['ABS C', green, 0]]);
  assert.equal(active(confirmed.calls.at(-1)).length, 0);
  assert.ok(events(confirmed.calls.at(-1))[0].includes(`ABS | CONFIRMADO | V | C | ${stamp(date, 930)} | ${stamp(date, 935)} | ${stamp(date, 940)}`));
});

test('AE-01/02 — referências por lado e faixa; insuficiência e dados inválidos', () => {
  const bars = history(5, 11);
  for (const item of bars) {
    const d = Array.from({ length: 11 }, (_, i) => day(i)).indexOf(item[4]);
    if (item[5] >= 1000) {
      item[8] = 1000000;
      item[9] = 1000;
    } else if (item[8] > item[9]) {
      item[8] = item[9] + (d === 0 ? 50000 : d * 1000);
    } else {
      item[9] = item[8] + 4000;
    }
  }
  const currentDay = day(11);
  const candidate = bar(currentDay, 935, 21000, 10000, 10000, 10050, 9950, 10030);
  const next = bar(currentDay, 940);
  const today = bar(currentDay, 930, 1000000, 1000);
  let result = run([...bars, today, candidate, next]).calls.at(-1);
  assert.ok(diagnostic(result).includes('REF=5500.0000 | ATR=100.0000 | N=30 | DIAS=10'));
  assert.ok(diagnostic(result).includes('C=21000.0000 | V=10000.0000'));
  assert.ok(diagnostic(result, 'CAND | ').includes('DELTA=+11000.0000 | D_PCT=+35.48 | INT=2.000'));
  const first = bars.find((item) => item[4] === day(1) && item[5] === 930);
  first[8] = first[9];
  result = run([...bars, today, candidate, next]).calls.at(-1);
  assert.ok(diagnostic(result).includes('REF=6000.0000 | ATR=100.0000 | N=29 | DIAS=10'));
  result = run([...bars, bar(currentDay, 930, 10000, 18000), next]).calls.at(-1);
  assert.ok(diagnostic(result).includes('REF=4000.0000'));

  for (const [prior, candidateBar, params, period, graph, reason] of [
    [history(5, 4), bar(day(4), 930, 20000, 10000), {}, 5, 1, 'REF_INSUF'],
    [history(1, 4), bar(day(4), 930, 20000, 10000), {}, 1, 1, 'REF_INSUF'],
    [history(5, 5), bar(day(5), 930, 20000, 10000), {}, 5, 1, 'REF_INSUF'],
    [history(), bar(date, 930, 0, 0), {}, 5, 1, 'SEM_AGRESSAO'],
    [history(), bar(date, 930, -1, 10000), {}, 5, 1, 'SEM_AGRESSAO'],
    [history(), bar(date, 930, 10000, 10000), {}, 5, 1, 'NEUTRO'],
    [history(), bar(date, 930, 20000, 10000, 10000, 9990), {}, 5, 1, 'SEM_PRECO'],
    [history(), absCandidate(), { PrazoReacao: 0 }, 5, 1, 'CONFIG_INVALIDA'],
    [history(), absCandidate(), {}, 15, 1, 'PERIODO_INCOMPATIVEL'],
    [history(), absCandidate(), {}, 5, 2, 'PERIODO_INCOMPATIVEL'],
  ]) {
    const result = run([...prior, candidateBar, bar(candidateBar[4], 935)], params, period, graph).calls.at(-1);
    assert.ok(diagnostic(result).includes(`MOTIVO=${reason}`), diagnostic(result));
    assert.ok(diagnostic(result, 'CAND | ').includes('ABS=NA'));
    assert.equal(active(result).length, 0);
  }
  const flat = [...history(), absCandidate(), bar(date, 935)];
  flat.forEach((item) => { item[0] = item[1] = item[2] = item[3] = 10000; });
  assert.ok(diagnostic(run(flat).calls.at(-1)).includes('MOTIVO=ATR_INSUF'));
  const gap = [...history(), bar(date, 930, 1000, 1000, 20000, 20050, 19950, 20000),
    bar(date, 940, 20000, 10000, 20000, 20050, 19950, 20000), bar(date, 945)];
  assert.ok(diagnostic(run(gap).calls.at(-1)).includes('MOTIVO=ATR_INSUF'));
  gap.at(-2)[5] = 935;
  gap.at(-1)[5] = 940;
  assert.ok(diagnostic(run(gap).calls.at(-1)).includes('ATR=100.0000'));
});

test('AE-03 — simetria ABS e paridade com Delta Efficiency', () => {
  const deltaStrategy = compile(readFileSync(join(__dirname, '../src/indicadores/delta-efficiency.ntsl')));
  for (const [buy, sell, move, expected, efficiency] of [
    [20000, 10000, 30, 'SIM', '0.150'], [20000, 10000, -30, 'SIM', '-0.150'],
    [20000, 10000, 0, 'SIM', '0.000'], [20000, 10000, 50, 'SIM', '0.250'],
    [20000, 10000, 51, 'NAO', null], [11250, 3750, 0, 'SIM', '0.000'],
    [5250, 4750, 0, 'NAO', null], [55000, 45000, 0, 'NAO', null],
  ]) {
    const candidate = bar(date, 930, buy, sell, 10000, Math.max(10050, 10000 + move), 9950, 10000 + move);
    for (const invert of [false, true]) {
      const fixture = invert ? mirror([candidate, bar(date, 935)]) : [candidate, bar(date, 935)];
      const bars = [...history(), ...fixture];
      const actual = run(bars).calls.at(-1);
      const legacy = run(bars, {}, 5, 1, deltaStrategy).calls.at(-1);
      const original = panel(legacy).find((line) => line.startsWith(stamp(date, 930))).split(' | ').at(-1);
      assert.equal(original === 'SIM', expected === 'SIM');
      assert.ok(diagnostic(actual, 'CAND | ').includes(`ABS=${expected}`));
      assert.equal(active(actual).length, expected === 'SIM' ? 1 : 0);
      if (expected === 'SIM') {
        const event = fields(active(actual)[0]);
        assert.equal(event.aggression, invert ? 'V' : 'C');
        assert.equal(event.reaction, invert ? 'C' : 'V');
        assert.equal(Number(event.efficiency), Number(efficiency));
        assert.equal(event.context, 'NA');
      }
    }
  }
  const oneMinute = run([...history(1), absCandidate(), bar(date, 931)], {}, 1).calls.at(-1);
  assert.equal(active(oneMinute).length, 1);
});

test('AE-04 — EXH espelhada, extremo, empate causal e limites de esforço', () => {
  for (const invert of [false, true]) {
    const session = invert ? mirror(exFixture()) : exFixture();
    const pending = run([...history(), ...session.slice(0, 7)]).calls.at(-1);
    const candidate = fields(active(pending).find((line) => line.includes(' | EXH | ')));
    assert.equal(candidate.candidate, stamp(date, 955));
    assert.equal(candidate.aggression, invert ? 'V' : 'C');
    assert.equal(candidate.fraction, '0.400');
    assert.equal(candidate.intensity, '0.800');
    assert.equal(candidate.atr, '100.0000');
    assert.equal(candidate.context, invert ? 'BAIXO' : 'ALTO');
    const result = run([...history(), ...session]);
    assert.deepEqual(markers(result.calls.at(-2)), [[invert ? 'EXH C' : 'EXH V', invert ? green : red, invert ? 0 : 2]]);
    const terminal = fields(events(result.calls.at(-1)).find((line) => line.includes(' | EXH | ')));
    assert.equal(terminal.state, 'CONFIRMADO');
    assert.equal(terminal.reactionAtr, '+0.550');
  }
  const boundary = exFixture();
  boundary[5][8] = 15000;
  boundary[5][9] = 8000;
  const allowed = run([...history(), ...boundary.slice(0, 7)], { IntensidadeExaustaoMax: 1.4 }).calls.at(-1);
  assert.equal(fields(active(allowed).find((line) => line.includes(' | EXH | '))).fraction, '0.700');
  const denied = run([...history(), ...boundary.slice(0, 7)], { IntensidadeExaustaoMax: 1.4, FracaoExaustaoMax: 0.69 }).calls.at(-1);
  assert.equal(active(denied).filter((line) => line.includes(' | EXH | ')).length, 0);

  for (const change of [
    (s) => { s[5][1] = 10064; },
    (s) => { s[4][8] = 1000; s[4][9] = 20000; },
    (s) => { s[3][1] = 10070; },
    (s) => { s[4][1] = 10060; s[4][8] = 1000; s[4][9] = 1000; s[3][1] = 10060; s[3][8] = 20000; s[3][9] = 10000; },
    (s) => { s[5][8] = 15000; s[5][9] = 8000; },
  ]) {
    const session = exFixture();
    change(session);
    const result = run([...history(), ...session.slice(0, 7)]).calls.at(-1);
    assert.equal(active(result).filter((line) => line.includes(' | EXH | ')).length, 0);
  }
});

test('AE-05/06 — prazo inclusivo, ATR congelado, cancelamento e expiração', () => {
  const candidate = absCandidate();
  const atExtreme = bar(date, 935, 1000, 1000, 10000, 10200, 9800, 9950);
  const between = bar(date, 940, 1000, 1000, 9950, 10100, 9900, 10000);
  const last = absReaction(945, 9940);
  const result = run([...history(), candidate, atExtreme, between, last, bar(date, 950)]);
  assert.deepEqual(markers(result.calls.at(-2)), [['ABS V', red, 2]]);
  const end = fields(events(result.calls.at(-1))[0]);
  assert.equal(end.atr, '100.0000');
  assert.equal(end.reactionAtr, '+0.600');
  assert.equal(end.finish, stamp(date, 945));

  const narrow = bar(date, 930, 20000, 10000, 10000, 10020, 9985, 10000);
  const shortReaction = bar(date, 935, 1000, 1000, 10000, 10010, 9960, 9970);
  const exactReaction = bar(date, 940, 1000, 1000, 9970, 10000, 9940, 9965);
  const exact = run([...history(), narrow, shortReaction, exactReaction, bar(date, 945)]);
  assert.deepEqual(markers(exact.calls.at(-3)), []);
  assert.deepEqual(markers(exact.calls.at(-2)), [['ABS V', red, 2]]);
  assert.equal(fields(events(exact.calls.at(-1))[0]).reactionAtr, '+0.350');

  for (const [session, reason, state] of [
    [[candidate, bar(date, 935, 1000, 1000, 10000, 10070, 9950, 10055), bar(date, 940)], 'CONTINUACAO', 'CANCELADO'],
    [[candidate, bar(date, 935), bar(date, 940), bar(date, 945, 1000, 1000, 10000, 10050, 9950, 9950), bar(date, 950)], 'PRAZO', 'EXPIRADO'],
    [[candidate, bar(date, 940), bar(date, 945)], 'LACUNA', 'CANCELADO'],
    [[candidate, bar(day(11), 930), bar(day(11), 935)], 'SESSAO', 'CANCELADO'],
    [[candidate, bar(date, 935, 1000, 1000, 10000, 9999, 9950, 10000), bar(date, 940)], 'SEM_PRECO', 'CANCELADO'],
  ]) {
    const result = run([...history(), ...session]);
    const event = fields(events(result.calls.at(-1))[0]);
    assert.equal(event.state, state);
    assert.equal(event.reason, reason);
    assert.equal(markers(result.calls.at(-2)).length, 0);
    if (['LACUNA', 'SESSAO', 'SEM_PRECO'].includes(reason)) assert.equal(event.reactionAtr, 'NA');
  }
  const missingFlow = absReaction();
  missingFlow[8] = missingFlow[9] = 0;
  const resultWithoutAggression = run([...history(), candidate, missingFlow, bar(date, 940)]);
  assert.equal(fields(events(resultWithoutAggression.calls.at(-1))[0]).state, 'CONFIRMADO');
  assert.ok(diagnostic(resultWithoutAggression.calls.at(-1)).includes('MOTIVO=SEM_AGRESSAO'));
});

test('AE-07 — preservação do primeiro e confirmação simultânea ABS+EXH', () => {
  const a = absCandidate();
  const ignored = absCandidate(935);
  const b = bar(date, 940, 12000, 8000, 10000, 10055, 9955, 10005);
  const reaction = absReaction(945);
  const session = [a, ignored, b, reaction, bar(date, 950)];
  const pending = run([...history(), ...session.slice(0, 4)], { JanelaExtremos: 2 }).calls.at(-1);
  assert.deepEqual(active(pending).map((line) => [fields(line).type, fields(line).candidate]),
    [['ABS', stamp(date, 930)], ['EXH', stamp(date, 940)]]);
  assert.ok(diagnostic(pending, 'CAND | ').includes('IGN=1'));
  const result = run([...history(), ...session], { JanelaExtremos: 2 });
  assert.deepEqual(markers(result.calls.at(-2)), [['ABS+EXH V', red, 2]]);
  assert.deepEqual(events(result.calls.at(-1)).map((line) => [fields(line).type, fields(line).state]),
    [['ABS', 'CONFIRMADO'], ['EXH', 'CONFIRMADO']]);
  const newCandidate = bar(date, 945, 20000, 10000, 9940, 9990, 9890, 9940);
  const reopened = run([...history(), a, ignored, b, newCandidate, bar(date, 950)], { JanelaExtremos: 2 });
  assert.deepEqual(markers(reopened.calls.at(-2)), [['ABS+EXH V', red, 2]]);
  assert.equal(fields(active(reopened.calls.at(-1))[0]).candidate, stamp(date, 945));
  const opposite = run([...history(), a, ...mirror([absCandidate(935)]), bar(date, 940)]).calls.at(-1);
  assert.deepEqual(active(opposite).map((line) => fields(line).aggression), ['C', 'V']);
});

test('AE-08/09/10/11 — recálculo, Replay, histórico dos cinco eventos e desenho opcional', () => {
  const candidate = absCandidate();
  const fixture = [...history(), candidate, absReaction(), bar(date, 940)];
  const { calls, terminal } = run(fixture);
  const last = fixture.length - 1;
  const expected = panel(calls[last]);
  fixture[last][8] = 500000;
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(terminal.step(last - 1, false), calls[last - 1]);
  assert.deepEqual(panel(terminal.step(last, true)), expected);
  assert.deepEqual(panel(run(fixture).calls.at(-1)), expected);
  const replay = boot(fixture);
  for (let i = 0; i < fixture.length; i++) {
    if (i > 0) assert.deepEqual(replay.step(i - 1, false), calls[i - 1]);
    const current = replay.step(i, true);
    assert.equal(markers(current).length, 0);
    if (i === last) assert.deepEqual(panel(current), expected);
  }
  const hidden = run(fixture, { MostrarPainel: false }).calls;
  assert.deepEqual(hidden[last - 1], calls[last - 1]);
  assert.deepEqual(panel(hidden[last]), []);
  const alternative = run(fixture, { ModoDesenhoPainel: 1 }).calls;
  assert.deepEqual(panel(alternative[last]), expected);
  const intermediate = run(fixture, { MostrarCandidatos: true }).calls;
  assert.ok(markers(intermediate[last - 2]).some(([label]) => label === 'ABS V CANDIDATO'));
  const expired = run([...history(), candidate, bar(date, 935), bar(date, 940), bar(date, 945), bar(date, 950)], { MostrarExpirados: true });
  assert.ok(markers(expired.calls.at(-2)).some(([label]) => label === 'ABS V EXPIRADO'));
  const cancelled = run([...history(), candidate, bar(date, 935, 1000, 1000, 10000, 10070, 9950, 10055), bar(date, 940)], { MostrarCancelados: true });
  assert.ok(markers(cancelled.calls.at(-2)).some(([label]) => label === 'ABS V CANCELADO'));
  const first = run([fixture[0]], {}).calls.at(-1);
  assert.equal(panel(first).filter((line) => line.startsWith('FIM | NA | SEM_EVENTOS')).length, 5);
  assert.ok(panel(first).slice(2, 11).every((line) => line.split(' | ').length === 19));
  assert.equal(active(first).length, 0);
  const many = [];
  for (let i = 0; i < 6; i++) {
    many.push(absCandidate(930 + i * 2), absReaction(931 + i * 2));
  }
  const recent = run([...history(1), ...many, bar(date, 942)], {}, 1).calls.at(-1);
  assert.deepEqual(events(recent).map((line) => fields(line).candidate),
    [940, 938, 936, 934, 932].map((time) => stamp(date, time)));
});

test('AE-12 — carga silenciosa, alerta único e dois eventos confirmados', () => {
  const bars = [...history(), absCandidate(), absCandidate(935),
    bar(date, 940, 12000, 8000, 10000, 10055, 9955, 10005), absReaction(945), bar(date, 950)];
  const inputs = { JanelaExtremos: 2, AlertasConfirmacao: true };
  const historical = run(bars, inputs).calls;
  const alerts = (items) => items.filter(([name]) => name === 'alert');
  assert.ok(historical.every((items) => alerts(items).length === 0));
  const terminal = boot(bars, inputs);
  for (let i = 0; i < bars.length; i++) {
    if (i > 0) terminal.step(i - 1, false);
    const observed = alerts(terminal.step(i, true));
    assert.deepEqual(observed, i === bars.length - 1 ? [['alert', red], ['alert', red]] : []);
    assert.deepEqual(alerts(terminal.step(i, true)), []);
  }
  assert.ok(run(bars).calls.every((items) => alerts(items).length === 0));
});

test('AE-14/15 — BOP ABS independente do saldo de agressão', () => {
  const prior = history(5, 2);
  const candidate = bar(date, 930, 0, 0, 10000, 10050, 9950, 10010);
  candidate[10] = 0.35;
  const reaction = bar(date, 935, 0, 0, 10010, 10050, 9940, 9940);
  const successor = bar(date, 940, 0, 0);
  const inputs = { HabilitarAgressao: false, HabilitarBalancaPoder: true };
  const result = run([...prior, candidate, reaction, successor], inputs);
  assert.deepEqual(markers(result.calls.at(-2)), [['BOP ABS V', red, 2]]);
  const event = events(result.calls.at(-1)).find((line) => line.includes(' | BOP | '));
  assert.ok(event, 'O painel deve identificar a fonte BOP');
  assert.equal(fields(event).delta, 'NA');
  assert.deepEqual(markers(run([...prior, candidate, reaction, successor], {
    HabilitarAgressao: false, HabilitarBalancaPoder: false }).calls.at(-2)), []);
});

function withBop(item, bop) {
  return [...item, bop];
}

function mirrorBop(bars) {
  return mirror(bars).map((item, i) => withBop(item, -(bars[i][10] ?? 0)));
}

test('AE-15 — BOP ABS espelhada, parâmetros nativos, limites e aquecimento', () => {
  const inputs = { HabilitarAgressao: false, HabilitarBalancaPoder: true, PeriodoBOP: 7, TipoMediaBOP: 1 };
  for (const [bop, move, expected] of [[0.25, 25, true], [0.249, 25, false], [0.25, 26, false],
    [0.30, -50, true], [0.30, -51, false]]) {
    const candidate = withBop(bar(date, 930, 0, 0, 10000, 10050, Math.min(9950, 10000 + move), 10000 + move), bop);
    const reaction = bar(date, 935, 0, 0, 10000 + move, 10050, 9890, 9890);
    for (const invert of [false, true]) {
      const session = [candidate, reaction, bar(date, 940, 0, 0)];
      const result = run([...history(5, 2), ...(invert ? mirrorBop(session) : session)], inputs);
      assert.deepEqual(markers(result.calls.at(-2)), expected ? [[`BOP ABS ${invert ? 'C' : 'V'}`, invert ? green : red, invert ? 0 : 2]] : []);
      assert.equal(result.terminal.nativeCalls.length, result.bars.length);
      assert.ok(result.terminal.nativeCalls.every((call) => call[1] === 7 && call[2] === 1));
    }
  }
  const candidate = withBop(bar(date, 930, 0, 0), 0.35);
  const fixture = [...history(5, 2), candidate, absReaction(), bar(date, 940)];
  const tooFew = run(fixture, { ...inputs, PeriodoBOP: 50 });
  assert.deepEqual(markers(tooFew.calls.at(-2)), []);
  assert.ok(diagnostic(tooFew.calls.at(-1), 'BOP DIAG | ').includes('MOTIVO=AQUECIMENTO_BOP'));
  const invalid = run(fixture, { ...inputs, TipoMediaBOP: 4 });
  assert.equal(invalid.terminal.nativeCalls.length, 0);
  assert.ok(diagnostic(invalid.calls.at(-1), 'BOP DIAG | ').includes('MOTIVO=CONFIG_INVALIDA'));
  const badBop = run([...history(5, 2), withBop(bar(date, 930, 0, 0), 1.1), bar(date, 935)], inputs);
  assert.ok(diagnostic(badBop.calls.at(-1), 'BOP DIAG | ').includes('MOTIVO=BOP_INVALIDA'));
});

test('AE-15 — BOP EXH espelhada, extremo, fração e neutralidade', () => {
  const inputs = { HabilitarAgressao: false, HabilitarBalancaPoder: true };
  for (const [previous, current, expected, fraction] of [
    [0.35, 0.12, true, '0.343'], [0.25, 0.15, true, '0.600'], [0.35, 0.151, false, null],
    [0.249, 0.12, false, null], [0.35, 0, true, '0.000'], [0.35, -0.05, false, null],
  ]) {
    const session = exFixture().map((item, i) => withBop(item, i === 4 ? previous : i === 5 ? current : 0));
    for (const invert of [false, true]) {
      const result = run([...history(5, 2), ...(invert ? mirrorBop(session) : session)], inputs);
      assert.deepEqual(markers(result.calls.at(-2)), expected ? [[`BOP EXH ${invert ? 'C' : 'V'}`, invert ? green : red, invert ? 0 : 2]] : []);
      if (expected) {
        const event = events(result.calls.at(-1)).find((line) => line.includes(' | BOP | '));
        assert.ok(event.includes(` | ${fraction} | `));
        assert.equal(fields(event).candidate, stamp(date, 955));
        assert.equal(fields(event).finish, stamp(date, 1000));
      }
    }
  }
});

test('AE-15 — BOP neutra preserva candidatos EXH nos dois extremos', () => {
  const inputs = { HabilitarAgressao: false, HabilitarBalancaPoder: true, JanelaExtremos: 2 };
  const session = [
    bar(date, 930, 0, 0),
    withBop(bar(date, 935, 0, 0, 9950, 10100, 9950, 10050), 0.40),
    withBop(bar(date, 940, 0, 0, 10050, 10050, 9900, 9950), -0.40),
    withBop(bar(date, 945, 0, 0, 10000, 10105, 9895, 10000), 0),
    withBop(bar(date, 950, 0, 0, 10000, 10005, 9890, 9890), 1.1),
    bar(date, 955, 0, 0),
  ];
  const fixture = [...history(5, 2), ...session];
  const pending = run(fixture.slice(0, -1), inputs).calls.at(-1);
  assert.deepEqual(active(pending).map((line) => [fields(line).type, fields(line).aggression]), [['EXH', 'C'], ['EXH', 'V']]);
  const result = run(fixture, inputs);
  assert.deepEqual(markers(result.calls.at(-2)), [['BOP EXH V', red, 2]]);
  assert.deepEqual(events(result.calls.at(-1)).map((line) => fields(line).state), ['CONFIRMADO', 'CANCELADO']);
  assert.ok(diagnostic(result.calls.at(-1), 'BOP DIAG | ').includes('BOP_INVALIDA'));
});

test('AE-14/17 — coexistência, agrupamento de marcadores e alertas, diagnóstico independente', () => {
  const candidate = withBop(absCandidate(), 0.35);
  const session = [...history(), candidate, absReaction(), bar(date, 940)];
  const inputs = { HabilitarBalancaPoder: true, AlertasConfirmacao: true };
  const result = run(session, inputs);
  assert.deepEqual(markers(result.calls.at(-2)), [['ABS V [DELTA+BOP]', red, 2]]);
  const completed = events(result.calls.at(-1));
  assert.equal(completed.length, 2);
  assert.ok(completed[0].includes(' | DELTA | '));
  assert.ok(completed[1].includes(' | BOP | '));
  assert.deepEqual(panel(run(session, { ...inputs, ModoDesenhoPainel: 1 }).calls.at(-1)), panel(result.calls.at(-1)));
  const replay = boot(session, inputs);
  for (let i = 0; i < session.length; i++) {
    if (i > 0) assert.deepEqual(markers(replay.step(i - 1, false)), markers(result.calls[i - 1]));
    const observed = replay.step(i, true).filter(([name]) => name === 'alert');
    assert.deepEqual(observed, i === session.length - 1 ? [['alert', red]] : []);
    assert.ok(replay.step(i, true).every(([name]) => name !== 'alert'));
  }
  assert.deepEqual(markers(run(session, { ...inputs, MinDeltaPct: -1 }).calls.at(-2)), [['BOP ABS V', red, 2]]);
  assert.deepEqual(markers(run(session, { ...inputs, PeriodoBOP: 0 }).calls.at(-2)), [['DELTA ABS V', red, 2]]);
  assert.deepEqual(markers(run(session, { HabilitarAgressao: false, HabilitarBalancaPoder: true }).calls.at(-2)), [['BOP ABS V', red, 2]]);
  assert.deepEqual(markers(run(session, {}).calls.at(-2)), [['ABS V', red, 2]]);
  for (const aggression of [false, true]) {
    for (const bop of [false, true]) {
      const waiting = run(session, { HabilitarAgressao: aggression, HabilitarBalancaPoder: bop, HabilitarWeisWave: true });
      assert.ok(diagnostic(waiting.calls.at(-1), 'WW DIAG | ').includes('AGUARDANDO_ONDA'));
      assert.equal(waiting.calls.at(-2).filter(([name]) => name === 'plottext').length, aggression || bop ? 1 : 0);
    }
  }
});

test('AE-10/17 — candles sem confirmação não recebem marcadores', () => {
  const fixture = [...history(), absCandidate(), absReaction(),
    ...[940, 945, 950, 955, 1000, 1005, 1010].map((time) => bar(date, time, 0, 0))];
  for (const MostrarPainel of [false, true]) {
    const calls = run(fixture, { MostrarPainel }).calls;
    const published = calls.flatMap((items, index) => markers(items).map((marker) => [index, marker]));
    assert.deepEqual(published, [[history().length + 1, ['ABS V', red, 2]]]);
  }
  for (const params of [
    { HabilitarAgressao: false, HabilitarBalancaPoder: false },
    { HabilitarAgressao: false, HabilitarBalancaPoder: true },
    { HabilitarAgressao: true, HabilitarBalancaPoder: true, MinDeltaPct: 100 },
  ]) {
    const calls = run(fixture, { ...params, MostrarPainel: false }).calls;
    assert.equal(calls.flatMap(markers).length, 0);
  }
});

function wwFixture(period = 1) {
  const prices = [10000, 10040, 10020, 10000, 9980, 10000, 10020, 10040, 10060, 10080,
    10060, 10040, 10020, 10000, 9980, 10000, 10020, 10040, 10045, 10050, 10055, 10060,
    10040, 10020, 10000, 9980];
  return prices.map((price, i) => {
    const minute = 9 * 60 + 30 + i * period;
    const time = Math.floor(minute / 60) * 100 + minute % 60;
    const direction = i === 0 ? 0 : Math.sign(price - prices[i - 1]);
    const delta = direction * (i >= 15 && i <= 21 ? 300 : 100);
    return bar(date, time, 1000 + Math.max(delta, 0), 1000 + Math.max(-delta, 0), price, price + 10, price - 10, price);
  });
}

test('AE-16 — WW ABS causal, onda confirmada e reação anterior à publicação', () => {
  const params = { HabilitarAgressao: false, HabilitarWeisWave: true, MinOndasRefWW: 1, AvancoMaxAbsWWATR: 1 };
  for (const period of [1, 5]) {
    const prior = history(period, 2);
    const session = wwFixture(period);
    for (const invert of [false, true]) {
      const bars = [...prior, ...(invert ? mirror(session) : session)];
      const result = run(bars, params, period);
      assert.deepEqual(markers(result.calls.at(-2)), [[`WW ABS ${invert ? 'C' : 'V'}`, invert ? green : red, invert ? 0 : 2]]);
      assert.equal(result.calls.slice(0, -2).flatMap(markers).length, 0);
      assert.deepEqual(markers(run(bars.slice(0, -1), params, period).calls.at(-1)), []);
      const completed = events(result.calls.at(-1)).find((line) => line.includes(' | WW | '));
      assert.ok(completed, 'A telemetria deve identificar a fonte WW');
      assert.equal(fields(completed).candidate, stamp(date, session[21][5]));
      assert.equal(fields(completed).finish, stamp(date, session[22][5]));
      assert.equal(fields(completed).publication, stamp(date, session[25][5]));
    }
  }
});

function wwDefaultFixture(period, pattern) {
  const series = [[10000, 0]];
  const append = (prices, delta) => prices.forEach((price) => series.push([price, delta]));
  for (let i = 0; i < 6; i++) {
    append([10020, 10040, 10060, 10080, 10100], 100);
    append([10080, 10060, 10040, 10020, 10000], -100);
  }
  if (pattern === 'EXH') {
    append([10020, 10040, 10060, 10080, 10100], 300);
    append([10080, 10060, 10040, 10020, 10000], -100);
    append([10020, 10040, 10060, 10080, 10100, 10120], 80);
    append([10100, 10080, 10060, 10040], -100);
  } else {
    append([10020, 10040, 10060, ...Array.from({ length: 30 }, (_, i) => 10061 + i)], 300);
    append([10070, 10050, 10030, 10010], -100);
  }
  return series.map(([price, delta], i) => {
    const minute = 9 * 60 + 30 + i * period;
    const time = Math.floor(minute / 60) * 100 + minute % 60;
    return bar(date, time, 1000 + Math.max(delta, 0), 1000 + Math.max(-delta, 0), price, price + 10, price - 10, price);
  });
}

test('AE-16 — sinais WW ABS e EXH com parâmetros padrão e cinco ondas anteriores', () => {
  const inputs = { HabilitarAgressao: false, HabilitarWeisWave: true };
  for (const period of [1, 5]) {
    for (const type of ['ABS', 'EXH']) {
      const session = wwDefaultFixture(period, type);
      for (const invert of [false, true]) {
        const fixture = [...history(period, 2), ...(invert ? mirror(session) : session)];
        const result = run(fixture, inputs, period);
        assert.deepEqual(markers(result.calls.at(-2)), [[`WW ${type} ${invert ? 'C' : 'V'}`, invert ? green : red, invert ? 0 : 2]]);
        const completed = events(result.calls.at(-1)).find((line) => line.includes(' | WW | '));
        assert.equal(fields(completed).type, type);
        assert.ok(diagnostic(result.calls.at(-1), 'WW ONDA | ').includes('REF_N=' + (type === 'ABS' ? 5 : 6)));
        assert.equal(fields(completed).candidate, stamp(date, session.at(-5)[5]));
      }
    }
  }
});

test('AE-16 — WW pendente depois da virada, prazo e cancelamento por continuidade', () => {
  const inputs = { HabilitarAgressao: false, HabilitarWeisWave: true, MinOndasRefWW: 1, AvancoMaxAbsWWATR: 1 };
  const session = wwFixture();
  for (let i = 22; i <= 24; i++) {
    session[i][0] = session[i][3] = 10055;
    session[i][1] = 10065;
    session[i][2] = 10040;
  }
  session.push(bar(date, 956));
  const fixture = [...history(1, 2), ...session];
  const pending = run(fixture.slice(0, -1), { ...inputs, PrazoReacao: 4 }, 1);
  assert.equal(active(pending.calls.at(-1)).filter((line) => line.includes(' | WW | ')).length, 1);
  assert.equal(markers(pending.calls.at(-2)).length, 0);
  const confirmed = run(fixture, { ...inputs, PrazoReacao: 4 }, 1);
  assert.deepEqual(markers(confirmed.calls.at(-2)), [['WW ABS V', red, 2]]);
  const expired = run(fixture, inputs, 1);
  assert.equal(expired.calls.flatMap(markers).length, 0);
  assert.equal(fields(events(expired.calls.at(-1)).find((line) => line.includes(' | WW | '))).state, 'EXPIRADO');
  const interrupted = fixture.map((item) => [...item]);
  interrupted.at(-3)[8] = interrupted.at(-3)[9] = 0;
  assert.equal(run(interrupted, inputs, 1).calls.flatMap(markers).length, 0);
});

test('AE-14/17 — oito combinações de fontes e coincidência WW com BOP', () => {
  const session = wwDefaultFixture(1, 'ABS');
  session.at(-3)[10] = 0.35;
  const fixture = [...history(1, 2), ...session];
  for (const aggression of [false, true]) {
    for (const bop of [false, true]) {
      for (const ww of [false, true]) {
        const params = { HabilitarAgressao: aggression, HabilitarBalancaPoder: bop, HabilitarWeisWave: ww };
        const result = run(fixture, params, 1);
        const expected = bop && ww ? 'ABS V [BOP+WW]' : bop ? 'BOP ABS V' : ww ? 'WW ABS V' : null;
        assert.deepEqual(markers(result.calls.at(-2)), expected ? [[expected, red, 2]] : []);
        if (bop && ww) {
          const completed = events(result.calls.at(-1));
          assert.equal(completed.filter((line) => line.includes(' | BOP | ') || line.includes(' | WW | ')).length, 2);
          assert.deepEqual(panel(run(fixture, { ...params, ModoDesenhoPainel: 1 }, 1).calls.at(-1)), panel(result.calls.at(-1)));
          const replay = boot(fixture, { ...params, AlertasConfirmacao: true }, 1);
          for (let i = 0; i < fixture.length; i++) {
            if (i > 0) assert.deepEqual(markers(replay.step(i - 1, false)), markers(result.calls[i - 1]));
            const observed = replay.step(i, true).filter(([name]) => name === 'alert');
            assert.deepEqual(observed, i === fixture.length - 1 ? [['alert', red]] : []);
            assert.equal(replay.step(i, true).filter(([name]) => name === 'alert').length, 0);
          }
        }
      }
    }
  }
});

test('AE-16 — referência, configuração e saldo adverso da WW', () => {
  const inputs = { HabilitarAgressao: false, HabilitarWeisWave: true };
  const insufficient = run([...history(1, 2), ...wwFixture()], inputs, 1);
  assert.equal(insufficient.calls.flatMap(markers).length, 0);
  assert.ok(diagnostic(insufficient.calls.at(-1), 'WW ONDA | ').includes('REF_ONDAS_INSUF'));
  const fixture = [...history(1, 2), ...wwDefaultFixture(1, 'ABS')];
  const invalid = run(fixture, { ...inputs, JanelaOndasWW: 2, MinOndasRefWW: 5 }, 1);
  assert.equal(invalid.calls.flatMap(markers).length, 0);
  assert.ok(diagnostic(invalid.calls.at(-1), 'WW DIAG | ').includes('CONFIG_INVALIDA'));
  const isolated = run(fixture, { ...inputs, HabilitarAgressao: true, HabilitarBalancaPoder: true,
    MinDeltaPct: -1, PeriodoBOP: 0, MaxDeslocAbsATR: -1, JanelaExtremos: 0 }, 1);
  assert.deepEqual(markers(isolated.calls.at(-2)), [['WW ABS V', red, 2]]);
  const opposite = wwDefaultFixture(1, 'ABS');
  for (let i = 61; i < opposite.length - 4; i++) {
    opposite[i][8] = 1000;
    opposite[i][9] = 1300;
  }
  const against = run([...history(1, 2), ...opposite], inputs, 1);
  assert.equal(against.calls.flatMap(markers).length, 0);
  assert.ok(diagnostic(against.calls.at(-1), 'WW ONDA | ').includes('SALDO_CONTRARIO'));
  const tooStrong = wwDefaultFixture(1, 'EXH');
  for (let i = 71; i < tooStrong.length - 4; i++) {
    tooStrong[i][8] = 1300;
    tooStrong[i][9] = 1000;
  }
  assert.equal(run([...history(1, 2), ...tooStrong], inputs, 1).calls.flatMap(markers).length, 0);
});

test('AE-17 — coincidência das três fontes no mesmo candle', () => {
  const prior = Array.from({ length: 10 }, (_, d) => Array.from({ length: 120 }, (_, i) => {
    const minute = 9 * 60 + 30 + i;
    const time = Math.floor(minute / 60) * 100 + minute % 60;
    return i % 2 === 0 ? bar(day(d), time, 10000, 5000) : bar(day(d), time, 5000, 10000);
  })).flat();
  const session = wwDefaultFixture(1, 'ABS');
  session.at(-3)[8] = 20000;
  session.at(-3)[9] = 10000;
  session.at(-3)[10] = 0.35;
  const result = run([...prior, ...session], { HabilitarBalancaPoder: true, HabilitarWeisWave: true }, 1);
  assert.deepEqual(markers(result.calls.at(-2)), [['ABS V [DELTA+BOP+WW]', red, 2]]);
  const completed = events(result.calls.at(-1));
  assert.ok(completed.some((line) => line.includes(' | DELTA | ')));
  assert.ok(completed.some((line) => line.includes(' | BOP | ')));
  assert.ok(completed.some((line) => line.includes(' | WW | ')));
});

for (const [name, fn] of cases) {
  fn();
  console.log(`PASS ${name}`);
}
console.log(`${cases.length} grupos de regressão executados no simulador NTSL local.`);
