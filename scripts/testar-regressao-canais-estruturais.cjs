'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Exercita o fonte NTSL pelo contrato gráfico do interpretador local.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start);
const { compile, runtime } = new Function('assert', `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const source = readFileSync(join(__dirname, '..', 'src/indicadores/canais-estruturais.ntsl'), 'utf8');
const program = compile(source);

const date = 1261218;
const primary = {
  PeriodoPrimario: 1,
  MostrarSecundario: false,
  MostrarTerciario: false,
  CorPrimario: 101,
  MostrarDiagnostico: false,
  ProtecaoPorBOS: false,
};

function fixture(rows, daily = false) {
  return rows.map(([high, low, close], i) => {
    const minutes = 570 + i * 5;
    return [close, high, low, close, date + (daily ? i : 0), daily ? 0 : Math.floor(minutes / 60) * 100 + minutes % 60, 100, 100];
  });
}

function run(bars, overrides = {}, everyBar = true, tick = 0.125) {
  const model = runtime(program, bars, { ...primary, ...overrides }, tick);
  const drawings = bars.map((_, i) => model.step(i, everyBar || i === bars.length - 1));
  return { model, drawings };
}

function lines(drawing) {
  return drawing.filter(([name]) => name === 'linesegment');
}

function prices(drawing) {
  return lines(drawing).map(([, p1, p2]) => [p1, p2]).sort((a, b) => a[0] - b[0]);
}

const rising = fixture([
  [105, 100, 103], [120, 111, 115], [115, 110, 112],
  [136, 120, 125], [125, 118, 122], [140, 127, 132], [132, 126, 130],
]);

// CE-01/02/06: F0=100, T1=120, F2=110; o fechamento de 3 confirma F2.
// Inclinação 5 por candle, largura 15; os três segmentos têm a mesma origem e fim.
const formed = run(rising.slice(0, 5));
assert.deepEqual(formed.drawings.slice(0, 4).map(lines), [[], [], [], []]);
assert.deepEqual(prices(formed.drawings[4]), [[100, 110], [107.5, 117.5], [115, 125]]);
for (const segment of lines(formed.drawings[4])) {
  assert.deepEqual(segment.slice(3, 6), [date, date, true]);
  assert.deepEqual(segment.slice(12, 14), [930, 940]);
}
console.log('PASS CE-01/02/06: confirmação causal, formação e geometria de alta');

// CE-03: novo topo e terceiro fundo recalculam largura e inclinação, respectivamente.
const expanded = run(rising);
assert.deepEqual(prices(expanded.drawings[5]), [[100, 115], [110.5, 125.5], [121, 136]]);
assert.deepEqual(prices(expanded.drawings[6]), [[110, 118], [121, 129], [132, 140]]);
for (const segment of lines(expanded.drawings[6])) {
  assert.deepEqual(segment.slice(12, 14), [940, 950]);
}

// O topo confirmado igual ao vigente não o substitui.
const equalTop = fixture([[105, 100, 103], [120, 106, 115], [115, 110, 112], [120, 116, 118], [119, 118, 118.5], [121, 119, 120]]);
const equal = run(equalTop);
assert.deepEqual(prices(equal.drawings[5]), prices(equal.drawings[4]));
const equalLow = fixture([[105, 100, 103], [120, 106, 115], [115, 110, 112], [136, 110, 125], [125, 118, 122]]);
assert.deepEqual(lines(run(equalLow).drawings[4]), []);
console.log('PASS CE-03: renovação de topo e inclinação, empates estritos');

// A inicialização SMC começa em perna de baixa; um fundo anterior permite o primeiro topo do espelho.
const falling = fixture([[140, 130, 135], ...rising.map(([, high, low, close]) => [250 - low, 250 - high, 250 - close])]);
const mirrored = run(falling);
assert.deepEqual(prices(mirrored.drawings[5]), [[135, 125], [142.5, 132.5], [150, 140]]);
assert.deepEqual(prices(mirrored.drawings[7]), [[118, 110], [129, 121], [140, 132]]);
console.log('PASS CE-02/03/06: formação e renovação espelhadas na baixa');

// CE-04: o pavio e o fechamento igual preservam; um fechamento inferior invalida sem candidato.
const broken = fixture([[105, 100, 103], [120, 106, 115], [115, 110, 112], [136, 116, 125], [125, 105, 109], [137, 117, 130]]);
assert.deepEqual(lines(run(broken).drawings[5]), []);
broken[4][3] = 110;
assert.deepEqual(prices(run(broken).drawings[5]), [[100, 115], [110.5, 125.5], [121, 136]]);

// O candidato de baixa (140,126,135) fica pronto enquanto a alta continua protegida.
const reversal = fixture([
  ...rising.map(([, high, low, close]) => [high, low, close]),
  [135, 128, 132], [132, 127, 129], [130, 125, 125.5], [129, 124, 126],
]);
const reversed = run(reversal);
assert.deepEqual(prices(reversed.drawings[9]), [[118, 126], [127, 135], [136, 144]]);
assert.deepEqual(prices(reversed.drawings[10]), [[128.5, 123.5], [134.25, 129.25], [140, 135]]);

// Perder o candidato contrário pelo seu próprio CHoCH impede reativação de estrutura consumida.
const expired = reversal.slice(0, 9).concat(fixture([[142, 127, 140], [140, 120, 125], [136, 121, 130]]).map((row, i) => {
  row[5] = 1015 + i * 5;
  return row;
}));
const expiredTrace = run(expired).drawings;
assert.ok(lines(expiredTrace[10]).length > 0);
assert.deepEqual(lines(expiredTrace[11]), []);

// Na baixa, fechamento acima do segundo topo protegido invalida do mesmo modo.
const brokenDown = falling.slice(0, 7).map((bar) => [...bar]);
brokenDown[5][1] = 150;
brokenDown[5][3] = 141;
assert.deepEqual(lines(run(brokenDown).drawings[6]), []);
console.log('PASS CE-04: pavio, toque, CHoCH e candidato contrário prévio');

// CE-05/07: recarga sequencial, apenas o último candle histórico, e mutação intrabar.
const reloaded = run(rising, {}, false);
assert.ok(reloaded.drawings.slice(0, -1).every((drawing) => lines(drawing).length === 0));
assert.deepEqual(lines(reloaded.drawings.at(-1)), lines(expanded.drawings.at(-1)));
const originalLast = rising.at(-1).slice();
rising.at(-1)[1] = 500;
rising.at(-1)[2] = 1;
rising.at(-1)[3] = 1;
assert.deepEqual(expanded.model.step(6), expanded.drawings[6]);
rising[rising.length - 1] = originalLast;
const daily = fixture(rising.map(([, high, low, close]) => [high, low, close]), true);
const dailyResult = run(daily);
assert.deepEqual(prices(dailyResult.drawings[6]), prices(expanded.drawings[6]));
for (const segment of lines(dailyResult.drawings[6])) {
  assert.deepEqual(segment.slice(3, 5), [date + 2, date + 4]);
  assert.deepEqual(segment.slice(12, 14), [0, 0]);
}
const overnight = rising.map((bar, i) => {
  const copy = [...bar];
  copy[4] = i < 2 ? date : date + 3;
  copy[5] = i < 2 ? 1755 + i * 5 : 930 + (i - 2) * 5;
  if (i === 1) copy[5] = 1800;
  return copy;
});
const acrossSession = run(overnight).drawings[4];
assert.deepEqual(prices(acrossSession), prices(formed.drawings[4]));
for (const segment of lines(acrossSession)) {
  assert.deepEqual(segment.slice(3, 5), [date, date + 3]);
  assert.deepEqual(segment.slice(12, 14), [1755, 930]);
}
console.log('PASS CE-05/07: candle em formação, recarga, sessões e último candle');

// CE-07: três escalas no mesmo gráfico. Somente as janelas que formam canal desenham.
const scales = { MostrarSecundario: true, MostrarTerciario: true, PeriodoSecundario: 2, PeriodoTerciario: 1, CorSecundario: 202, CorTerciario: 303 };
const independent = run(rising, scales).drawings[4];
assert.deepEqual(lines(independent).map((line) => line[7]), [101, 101, 101, 303, 303, 303]);
const allScales = run(rising, { ...scales, PeriodoSecundario: 1 }).drawings[4];
assert.deepEqual(lines(allScales).map((line) => line[7]), [101, 101, 101, 202, 202, 202, 303, 303, 303]);
assert.deepEqual(prices(run(rising, { Mostrar50Primario: false }).drawings[4]), [[100, 110], [115, 125]]);
assert.deepEqual(lines(run(rising, { MostrarPrimario: false }).drawings[4]), []);
console.log('PASS CE-07: independência das escalas e visibilidade');

// CE-06/07: projeções completas compartilham a borda adjacente; centros independentes.
const projected = run(rising, { ProjecoesAcimaPrimario: 2, ProjecoesAbaixoPrimario: 1 }).drawings[4];
assert.deepEqual(prices(projected), [[85, 95], [92.5, 102.5], [100, 110], [107.5, 117.5], [115, 125], [122.5, 132.5], [130, 140], [137.5, 147.5], [145, 155]]);
assert.deepEqual(prices(run(rising, { ProjecoesAcimaPrimario: 1, Mostrar50ProjecoesPrimario: false }).drawings[4]), [[100, 110], [107.5, 117.5], [115, 125], [130, 140]]);
assert.deepEqual(prices(run(rising, { ProjecoesAbaixoPrimario: 1, Mostrar50Primario: false }).drawings[4]), [[85, 95], [92.5, 102.5], [100, 110], [115, 125]]);
const max = run(rising, { ProjecoesAcimaPrimario: 99, ProjecoesAbaixoPrimario: 5 }).drawings[4];
assert.equal(lines(max).length, 23);
assert.deepEqual(lines(run(rising, { MostrarPrimario: false, ProjecoesAcimaPrimario: 3 }).drawings[4]), []);
assert.equal(lines(run(rising, { ...scales, PeriodoSecundario: 1, ProjecoesAcimaSecundario: 2, ProjecoesAbaixoSecundario: 1 }).drawings[4]).length, 15);
assert.deepEqual(prices(run(rising, { ProjecoesAcimaPrimario: -1 }).drawings[4]), prices(formed.drawings[4]));
const maxBoth = run(rising, { ...scales, PeriodoSecundario: 1, ProjecoesAcimaPrimario: 5, ProjecoesAbaixoPrimario: 5,
  ProjecoesAcimaSecundario: 5, ProjecoesAbaixoSecundario: 5 }).drawings[4];
assert.equal(lines(maxBoth).length, 49);
const updatedProjected = run(rising, { ProjecoesAcimaPrimario: 1, ProjecoesAbaixoPrimario: 1 }).drawings[6];
assert.deepEqual(prices(updatedProjected), [[88, 96], [99, 107], [110, 118], [121, 129], [132, 140], [143, 151], [154, 162]]);
assert.deepEqual(prices(run(falling, { ProjecoesAbaixoPrimario: 1 }).drawings[5]), [[120, 110], [127.5, 117.5], [135, 125], [142.5, 132.5], [150, 140]]);
console.log('PASS CE-06/07: projeções independentes, completas, limites e centros');

// Projeções no terciário seguem o mesmo contrato gráfico das demais escalas.
const tertiary = { MostrarPrimario: false, MostrarTerciario: true, PeriodoTerciario: 1, CorTerciario: 303 };
const tertiaryProjected = run(rising, { ...tertiary, ProjecoesAcimaTerciario: 2, ProjecoesAbaixoTerciario: 1 }).drawings[4];
assert.deepEqual(prices(tertiaryProjected), prices(projected));
assert.ok(lines(tertiaryProjected).every((line) => line[7] === 303));
assert.deepEqual(prices(run(rising, { ...tertiary, ProjecoesAcimaTerciario: 1, Mostrar50ProjecoesTerciario: false }).drawings[4]), [[100, 110], [107.5, 117.5], [115, 125], [130, 140]]);
assert.deepEqual(prices(run(rising, { ...tertiary, ProjecoesAbaixoTerciario: 1, Mostrar50Terciario: false }).drawings[4]), [[85, 95], [92.5, 102.5], [100, 110], [115, 125]]);
assert.deepEqual(lines(run(rising, { ...tertiary, MostrarTerciario: false, ProjecoesAbaixoTerciario: 3 }).drawings[4]), []);
const brokenTerciary = broken.map((row) => [...row]);
brokenTerciary[4][3] = 109;
assert.deepEqual(lines(run(brokenTerciary, { ...tertiary, ProjecoesAcimaTerciario: 2 }).drawings[5]), []);
const maxAll = run(rising, { ...scales, PeriodoSecundario: 1, ProjecoesAcimaPrimario: 5, ProjecoesAbaixoPrimario: 5,
  ProjecoesAcimaSecundario: 5, ProjecoesAbaixoSecundario: 5, ProjecoesAcimaTerciario: 9, ProjecoesAbaixoTerciario: 5 }).drawings[4];
assert.equal(lines(maxAll).length, 69);
console.log('PASS CE-13: projeções independentes no terciário e máximo de 69 segmentos');

// Reprodução de um gráfico temporal de 5 minutos com os períodos padrão.
// As pernas têm 30 candles e os fundos são ascendentes em todas as escalas.
const turns = [120, 100, 140, 115, 155, 130, 170, 145];
const longBars = Array.from({ length: 207 }, (_, i) => {
  const leg = Math.floor(i / 30);
  const value = turns[leg] + (turns[leg + 1] - turns[leg]) * ((i % 30) / 30);
  const minutes = 570 + (i % 80) * 5;
  return [value, value + 2, value - 2, value, date + Math.floor(i / 80), Math.floor(minutes / 60) * 100 + minutes % 60, 100, 100];
});
const longTrace = run(longBars, { PeriodoPrimario: 20, PeriodoSecundario: 10, PeriodoTerciario: 5,
  MostrarSecundario: true, MostrarTerciario: true, CorSecundario: 202, CorTerciario: 303 }, false);
assert.equal(lines(longTrace.drawings.at(-1)).length, 9);
assert.deepEqual(lines(longTrace.drawings.at(-1)).map((line) => line[7]), [101, 101, 101, 202, 202, 202, 303, 303, 303]);

const diag = run(rising, { MostrarDiagnostico: true }).drawings[4];
assert.equal(lines(diag).length, 5);
assert.deepEqual(lines(diag).at(-2).slice(5, 7), [false, 'CE V8 M=1 B=4 P:1VJ/1/2/L110 S:0--/-1/-1 T:0--/-1/-1']);
assert.deepEqual(lines(diag).at(-1).slice(5, 7), [true, 'EXT CE']);
console.log('PASS CE-08: janelas padrão em 5 minutos, sonda e diagnóstico de estado');

// CE-09: todos os carimbos posicionais são séries próprias, conforme o contrato do Profit.
assert.equal((source.match(/\b(?:Date|Time)\s*\[/gi) ?? []).length, 0, 'Date/Time posicionais diretos sinalizados pelo compilador');
console.log('PASS CE-09: datas e horários históricos capturados em séries próprias');

// CE-10: proteção ICT. F2 ajusta a geometria, mas só se torna protegido após BOS acima de T1.
const pendingBos = fixture([
  [105, 100, 103], [120, 111, 115], [115, 110, 112], [119, 116, 118],
  [118, 105, 108], [130, 115, 125], [127, 104, 107], [129, 106, 120],
]);
const protectedTrace = run(pendingBos, { ProtecaoPorBOS: true }).drawings;
assert.deepEqual(prices(protectedTrace[4]), [[100, 110], [107.5, 117.5], [115, 125]]);
assert.deepEqual(prices(protectedTrace[5]), prices(protectedTrace[4]), 'correção abaixo de F2 antes do BOS preserva F1 protegido');
assert.deepEqual(prices(protectedTrace[6]), [[100, 105], [109.375, 114.375], [118.75, 123.75]], 'o fundo confirmado de 105 substitui a âncora de 110 rompida, usando F1 protegido como base');
assert.ok(lines(protectedTrace[7]).length > 0, 'um F2 já rompido não pode ser promovido depois');
assert.deepEqual(prices(run(pendingBos).drawings[5]), [[110.5, 109.5], [115.25, 114.25], [120, 119]], 'modo de proteção por último pivô preserva a inversão anterior');

const bosConfirmed = fixture([[105, 100, 103], [120, 106, 115], [115, 110, 112], [136, 116, 125], [125, 105, 109], [137, 117, 130]]);
assert.deepEqual(lines(run(bosConfirmed, { ProtecaoPorBOS: true }).drawings[5]), [], 'BOS acima de T1 promove F2 e o fechamento abaixo de F2 invalida');
const ruptureDiagnostic = lines(run(bosConfirmed, { ProtecaoPorBOS: true, MostrarDiagnostico: true }).drawings[5]).at(-2)[6];
assert.match(ruptureDiagnostic, /P:0-J\/2\/3\/X4@110/);

const pendingDown = fixture([[140, 130, 135], ...pendingBos.map(([, high, low, close]) => [250 - low, 250 - high, 250 - close])]);
const protectedDown = run(pendingDown, { ProtecaoPorBOS: true }).drawings;
assert.deepEqual(prices(protectedDown[5]), [[135, 125], [142.5, 132.5], [150, 140]]);
assert.deepEqual(prices(protectedDown[6]), prices(protectedDown[5]), 'regra de proteção espelhada nos topos');
assert.deepEqual(prices(protectedDown[7]), [[131.25, 126.25], [140.625, 135.625], [150, 145]], 'reancoragem espelhada na correção do canal de baixa');

const bosDuringWindow = fixture([
  [105, 100, 103], [110, 105, 108], [120, 111, 115], [117, 112, 114], [115, 110, 112],
  [125, 116, 123], [119, 117, 118], [118, 105, 108], [120, 106, 116],
]);
const delayed = run(bosDuringWindow, { PeriodoPrimario: 2, ProtecaoPorBOS: true }).drawings;
assert.ok(lines(delayed[7]).length > 0);
assert.deepEqual(lines(delayed[8]), [], 'BOS anterior ao candle de publicação também promove a proteção');
assert.equal(lines(run(longBars, { ProtecaoPorBOS: true, PeriodoPrimario: 20, PeriodoSecundario: 10, PeriodoTerciario: 5,
  MostrarSecundario: true, MostrarTerciario: true, CorSecundario: 202, CorTerciario: 303 }, false).drawings.at(-1)).length, 9);
const correctionAfterBos = fixture([
  ...rising.map(([, high, low, close]) => [high, low, close]),
  [130, 115, 116], [135, 120, 132], [134, 121, 130],
]);
const adjustedAfterBos = run(correctionAfterBos, { ProtecaoPorBOS: true }).drawings[9];
assert.deepEqual(prices(adjustedAfterBos), [[110, 115], [123.5, 128.5], [137, 142]], 'reancoragem usa F2 promovido por BOS com sua data e barra originais');
for (const segment of lines(adjustedAfterBos)) {
  assert.deepEqual(segment.slice(12, 14), [940, 1005]);
}
assert.equal(program.inputs.mostrardiagnostico, false, 'o diagnóstico temporário deve iniciar desabilitado');
console.log('PASS CE-10: proteção promovida por BOS, correção interna e CHoCH');

// CE-11: a plataforma pode arredondar endpoints ao tick. Alinhar a largura e
// aplicar a mesma variação quantizada a todas as linhas, evitando divergência na extrapolação.
const smallSlope = fixture([[105, 100, 105], [130, 115, 125], [120, 115, 115], [115, 105, 110], [125, 110, 120], [130, 115, 125]]);
const smallSlopeDrawing = run(smallSlope, { ProjecoesAcimaPrimario: 1, ProjecoesAbaixoPrimario: 1 }, true, 5).drawings[5];
assert.deepEqual(prices(smallSlopeDrawing), [[70, 75], [85, 90], [100, 105], [115, 120], [130, 135], [145, 150], [160, 165]]);
assert.ok(lines(smallSlopeDrawing).every(([, first, last]) => last - first === 5));
const oddWidth = run(rising, { ProjecoesAcimaPrimario: 1, ProjecoesAbaixoPrimario: 1 }, true, 5).drawings[4];
assert.deepEqual(prices(oddWidth), [[85, 95], [95, 105], [100, 110], [110, 120], [115, 125], [125, 135], [130, 140]]);
assert.ok(lines(oddWidth).every(([, first, last]) => first % 5 === 0 && last % 5 === 0 && last - first === 10), 'até os centros de um canal de largura ímpar devem usar deslocamento idêntico entre endpoints');
console.log('PASS CE-11: paralelismo no incremento mínimo de preço');

// Caso de Replay informado pelo usuário: 5473/1292/305 candles em 1 minuto.
// A sequência F0/T1/F2 é confirmada em instantes distintos nas três escalas.
// Execute explicitamente, pois o interpretador local calcula cada janela por varredura.
if (process.argv.includes('--janelas-longas') || process.argv.includes('--janelas-1292')) {
  const periods = process.argv.includes('--janelas-1292') ? [1292, 305, 72] : [5473, 1292, 305];
  const first = [[105, 100, 103], [150, 111, 145], [115, 110, 112]];
  const bars = Array.from({ length: periods[0] + 4 }, (_, i) => {
    const [high, low, close] = first[i] ?? [120, 116, 118];
    const minutes = 540 + (i % 500);
    return [close, high, low, close, 1261201 + Math.floor(i / 500), Math.floor(minutes / 60) * 100 + minutes % 60, 100, 100];
  });
  const longWindows = run(bars, { PeriodoPrimario: periods[0], PeriodoSecundario: periods[1], PeriodoTerciario: periods[2],
    MostrarSecundario: true, MostrarTerciario: true, CorSecundario: 202, CorTerciario: 303, ProtecaoPorBOS: true });
  assert.equal(lines(longWindows.drawings[periods[2] + 2]).length, 0);
  assert.deepEqual(lines(longWindows.drawings[periods[2] + 3]).map((line) => line[7]), [303, 303, 303]);
  assert.deepEqual(lines(longWindows.drawings[periods[1] + 3]).map((line) => line[7]), [202, 202, 202, 303, 303, 303]);
  assert.deepEqual(lines(longWindows.drawings[periods[0] + 3]).map((line) => line[7]), [101, 101, 101, 202, 202, 202, 303, 303, 303]);
  console.log(`PASS CE-12: ${[...periods].reverse().join(', ')} candles publicam o terceiro pivô na barra N+3`);
}
