'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Exercita o fonte NTSL pela mesma interface grafica da regressao SMC.
const simulator = readFileSync(join(__dirname, 'testar-regressao-smc.cjs'), 'utf8');
const start = simulator.indexOf('const binary = {');
const end = simulator.indexOf('const original = compile(baseline);');
assert.ok(start >= 0 && end > start);
const { compile, runtime } = new Function('assert', `${simulator.slice(start, end)}\nreturn { compile, runtime };`)(assert);
const source = readFileSync(join(__dirname, '..', 'src/indicadores/lta-ltb-canais.ntsl'), 'utf8');
const program = compile(source);

const families = ['LTAPrimaria', 'LTBPrimaria', 'LTASecundaria', 'LTBSecundaria', 'LTATerciaria', 'LTBTerciaria'];
const settings = { PeriodoPrimario: 1, PeriodoSecundario: 1, PeriodoTerciario: 1 };
for (const [i, family] of families.entries()) {
  settings[`Mostrar${family}`] = i < 2;
  settings[`Cor${family}`] = i + 101;
}

function fixture(rows, daily = false) {
  return rows.map(([high, low, close], i) => {
    const minute = 570 + i * 5;
    return [close, high, low, close, 1261218 + (daily ? i : 0), daily ? 0 : Math.floor(minute / 60) * 100 + minute % 60, 100, 100];
  });
}

function run(bars, overrides = {}, tick = 0.5, everyBar = true) {
  const model = runtime(program, bars, { ...settings, ...overrides }, tick);
  const drawings = bars.map((_, i) => model.step(i, everyBar || i === bars.length - 1));
  return { model, drawings };
}

const lines = (drawing, color) => drawing.filter(call => call[0] === 'linesegment' && (color === undefined || call[7] === color));
const prices = (drawing, color) => lines(drawing, color).map(call => call.slice(1, 3)).sort((a, b) => a[0] - b[0]);

const both = fixture([
  [125, 110, 115], [116, 100, 108], [130, 112, 120],
  [116, 110, 113], [125, 114, 118], [119, 116, 117], [120, 117, 118],
]);

const formed = run(both);
assert.deepEqual(formed.drawings.slice(0, 5).map(d => lines(d).length), [0, 0, 0, 0, 0]);
assert.deepEqual(prices(formed.drawings[5], 101), [[100, 110], [112.5, 122.5], [125, 135]]);
assert.deepEqual(prices(formed.drawings[5], 102), []);
assert.deepEqual(prices(formed.drawings[6], 101), prices(formed.drawings[5], 101));
assert.deepEqual(prices(formed.drawings[6], 102), [[112, 107], [121, 116], [130, 125]]);
for (const call of lines(formed.drawings[6], 101)) {
  assert.deepEqual(call.slice(3, 6), [1261218, 1261218, true]);
  assert.deepEqual(call.slice(12, 14), [935, 945]);
}
console.log('PASS LT-01/02/03: pivôs simétricos, dois pontos e canais simultâneos');

// O candidato da barra 1 é mais baixo que o candle posterior, mas a barra
// anterior tem mínima ainda mais baixa, de modo que a janela bilateral o rejeita.
const leftRejected = fixture([[130,100,110],[120,102,110],[135,115,120],
  [125,110,115],[140,120,130],[138,125,130]]);
assert.deepEqual(prices(run(leftRejected).drawings[5], 101), []);
const equalLow = fixture([[125,110,115],[116,100,108],[130,100,120],
  [116,110,113],[125,114,118],[119,116,117]]);
assert.deepEqual(prices(run(equalLow).drawings[5], 101), []);

// A máxima absoluta de 140 na barra 4 tem distância 25; a máxima de 135
// na barra 2 tem distância 30 e, portanto, define a paralela da base 100–120.
const distance = fixture([[125,110,115],[110,100,105],[135,115,125],
  [130,121,125],[140,130,135],[125,120,123],[135,125,130],[133,126,130]]);
assert.deepEqual(prices(run(distance).drawings[7], 101), [[100,120],[115,135],[130,150]]);
console.log('PASS LT-01/03: rejeição pela janela esquerda, empate e maior distância vertical');

const reloaded = run(both, {}, 0.5, false);
assert.ok(reloaded.drawings.slice(0, -1).every(drawing => !lines(drawing).length));
assert.deepEqual(reloaded.drawings.at(-1), formed.drawings.at(-1));
const original = both.at(-1).slice();
both.at(-1)[1] = 1000;
both.at(-1)[2] = 1;
both.at(-1)[3] = 1;
assert.deepEqual(formed.model.step(both.length - 1), formed.drawings.at(-1));
both[both.length - 1] = original;
console.log('PASS LT-06: recarga e independência da barra em formação');

// LT-05: as seis famílias podem compartilhar o gráfico e projetar de ambos os lados.
const fullSettings = {};
for (const family of families) {
  fullSettings[`Mostrar${family}`] = true;
  fullSettings[`ProjecoesAcima${family}`] = 5;
  fullSettings[`ProjecoesAbaixo${family}`] = 5;
}
const full = run(both, fullSettings).drawings.at(-1);
assert.equal(lines(full).length, 138);
for (let color = 101; color <= 106; color++) assert.equal(lines(full, color).length, 23);
assert.deepEqual(prices(full, 101).slice(0, 3), [[-25, -15], [-12.5, -2.5], [0, 10]]);
assert.deepEqual(prices(full, 101).slice(-3), [[225, 235], [237.5, 247.5], [250, 260]]);
const selected = run(both, {
  ...fullSettings, MostrarLTAPrimaria: false, Mostrar50LTBPrimaria: false,
  ProjecoesAcimaLTASecundaria: 2, ProjecoesAbaixoLTASecundaria: 1,
  Mostrar50ProjecoesLTASecundaria: false, ProjecoesAcimaLTBTerciaria: 99,
  ProjecoesAbaixoLTBTerciaria: -3,
}).drawings.at(-1);
assert.equal(lines(selected, 101).length, 0);
assert.equal(lines(selected, 102).length, 22);
assert.equal(lines(selected, 103).length, 6);
assert.equal(lines(selected, 106).length, 13);
assert.deepEqual(prices(selected, 103), [[75, 85], [100, 110], [112.5, 122.5], [125, 135], [150, 160], [175, 185]]);
console.log('PASS LT-05: 138 segmentos, seis controles de visibilidade, centros e projeções independentes');

const prefix = both.slice(0, 6).map(([, h, l, c]) => [h, l, c]);
const corrected = fixture([...prefix, [120, 117, 118], [119, 106, 108], [124, 111, 116], [121, 112, 118]]);
const correctionTrace = run(corrected).drawings;
assert.deepEqual(prices(correctionTrace[8], 101), prices(formed.drawings[5], 101));
assert.deepEqual(prices(correctionTrace[9], 101), [[100, 106], [114.5, 120.5], [129, 135]]);
assert.equal(lines(correctionTrace[9], 102).length, 3);
const renewed = fixture([...prefix, [124, 120, 122], [122, 118, 120], [128, 123, 125], [127, 124, 125]]);
assert.deepEqual(prices(run(renewed).drawings[9], 101), [[110, 118], [116.5, 124.5], [123, 131]]);
console.log('PASS LT-03/04: correção interna e renovação da base, largura recalculada');

// Avanço além da paralela não muda a geometria. O BOS favorece a LTA e
// promove 110; o fechamento contra esse nível retira apenas a sua família.
const promoted = fixture([...prefix, [120, 117, 118], [160, 118, 150], [155, 121, 150], [125, 105, 109], [127, 117, 120]]);
const promotedTrace = run(promoted).drawings;
assert.deepEqual(prices(promotedTrace[8], 101), prices(formed.drawings[5], 101));
assert.deepEqual(lines(promotedTrace[8], 102), []);
assert.deepEqual(prices(promotedTrace[10], 101), []);
const wick = fixture([...prefix, [120, 95, 100], [121, 115, 118], [122, 118, 120]]);
assert.deepEqual(prices(run(wick).drawings[8], 101), prices(formed.drawings[5], 101));
const broken = fixture([...prefix, [120, 95, 99], [121, 115, 118], [122, 118, 120]]);
const brokenTrace = run(broken).drawings;
assert.deepEqual(prices(brokenTrace[7], 101), []);
assert.equal(lines(brokenTrace[7], 102).length, 3);
assert.deepEqual(prices(brokenTrace[8], 101), []);
const restarted = fixture([...prefix, [120,95,99],[121,108,115],[120,100,105],
  [130,112,120],[115,108,112],[125,115,120],[126,116,120]]);
const restored = run(restarted).drawings;
for (let i = 7; i < 12; i++) assert.deepEqual(prices(restored[i], 101), []);
assert.deepEqual(prices(restored[12], 101), [[100,108],[113,121],[126,134]]);
const confirmedWithBOS = fixture([[125, 110, 115], [116, 100, 108], [130, 112, 120],
  [116, 110, 113], [150, 114, 140], [125, 105, 109], [127, 117, 120]]);
assert.equal(lines(run(confirmedWithBOS).drawings[5], 101).length, 3);
assert.deepEqual(prices(run(confirmedWithBOS).drawings[6], 101), []);
console.log('PASS LT-04: BOS posterior e na confirmação, toque, pavio, invalidação independente');

// Espelhar o OHLC e trocar a cor correspondente. O lado oposto mantém
// a mesma sequência de publicação, renovação e invalidação em preços espelhados.
for (const bars of [both, corrected, renewed, promoted, wick, broken, confirmedWithBOS]) {
  const reflected = bars.map(([o,h,l,c,...rest]) => [250-o, 250-l, 250-h, 250-c, ...rest]);
  const a = run(bars).drawings;
  const b = run(reflected).drawings;
  for (let i = 0; i < bars.length; i++) {
    assert.deepEqual(prices(b[i], 102), prices(a[i], 101).map(([x,y]) => [250-x,250-y]).reverse());
    assert.deepEqual(prices(b[i], 101), prices(a[i], 102).map(([x,y]) => [250-x,250-y]).reverse());
  }
}
console.log('PASS LT-02/04: regras espelhadas de LTA e LTB');

// As três janelas reais de 20/10/5 confirmam os mesmos extremos em momentos diferentes.
const wave = [];
const points = [125, 100, 140, 110, 135, 115, 130];
for (let i = 0; i < points.length - 1; i++) {
  for (let j = 0; j < 25; j++) {
    const price = points[i] + (points[i+1] - points[i]) * j / 25;
    wave.push([price+1, price-1, price]);
  }
}
wave.push([131,129,130]);
const allShown = Object.fromEntries(families.map(family => [`Mostrar${family}`, true]));
const three = run(fixture(wave), { ...allShown, PeriodoPrimario: 20, PeriodoSecundario: 10, PeriodoTerciario: 5 }).drawings;
for (const [color, confirmation] of [[101,96],[103,86],[105,81],[102,121],[104,111],[106,106]]) {
  assert.equal(lines(three[confirmation-1], color).length, 0, `${color} before confirmation`);
  assert.equal(lines(three[confirmation], color).length, 3, `${color} on confirmation`);
  assert.equal(lines(three.at(-1), color).length, 3);
}
const independent = run(fixture(wave), { ...allShown, PeriodoPrimario: 30, PeriodoSecundario: 10, PeriodoTerciario: 5 }).drawings;
assert.equal(lines(independent[96], 101).length, 0);
for (const color of [103,104,105,106]) assert.deepEqual(lines(independent.at(-1), color), lines(three.at(-1), color));
console.log('PASS LT-01/02: janelas 20/10/5 e sensibilidade independente');

const daily = fixture(both.map(([,h,l,c]) => [h,l,c]), true);
assert.deepEqual(prices(run(daily).drawings[6], 101), prices(formed.drawings[6], 101));
for (const call of lines(run(daily).drawings[6], 101)) {
  assert.deepEqual(call.slice(3,5), [1261219,1261221]);
  assert.deepEqual(call.slice(12,14), [0,0]);
}
const overnight = both.map((bar, i) => i < 3 ? bar : [...bar.slice(0,4),1261221,930 + (i-3)*5,...bar.slice(6)]);
const sessions = run(overnight).drawings[6];
assert.deepEqual(prices(sessions, 101), prices(formed.drawings[6], 101));
for (const call of lines(sessions, 101)) assert.deepEqual(call.slice(3,5), [1261218,1261221]);

// WIN com tick=5 e largura ímpar em ticks: todos os endpoints são múltiplos
// do tick, e o deslocamento entre endpoints é comum a toda a família.
const tickBars = fixture([[125,110,115],[115,100,105],[130,115,120],
  [115,110,115],[125,115,120],[120,115,120],[120,115,120]]);
const quantized = lines(run(tickBars, { ProjecoesAcimaLTAPrimaria: 2, ProjecoesAbaixoLTAPrimaria: 2 }, 5).drawings[6], 101);
assert.equal(quantized.length, 11);
for (const [, p1, p2] of quantized) {
  assert.equal(p1 % 5, 0);
  assert.equal(p2 % 5, 0);
  assert.equal(p2 - p1, 10);
}
console.log('PASS LT-06: sessões, diário e paralelismo no incremento mínimo');
