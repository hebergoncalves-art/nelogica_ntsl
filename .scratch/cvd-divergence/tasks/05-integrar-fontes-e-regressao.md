# 05 — Integrar RSI e Balança do Poder e validar regressão

Status: validada localmente

Dependências: [PRD](../prd.md), [spec](../spec.md) e [plano aprovado](../plano-rsi-balanca-do-poder.md).

## Aceite

- [x] CVD-01 a CVD-07, CVD-09 a CVD-11. Preservar a detecção CVD, a confirmação causal, as coordenadas e o diagnóstico. Adaptar a regressão à alteração aprovada de `DetectarAltista(True)`.
- [x] CVD-12 e CVD-13. Verificar cada fonte habilitada isoladamente, combinações, dados de agressão indisponíveis, configuração de fonte inválida, limites temporais, aquecimento, regular altista e baixista, empates e uso único.
- [x] CVD-14. Verificar preço com sinais simultâneos e segmentos deduplicados, os três painéis individuais e a opção de omitir segmentos.
- [x] CVD-15. Verificar publicação após a tolerância, repetibilidade durante ticks e recarga.
- [x] Executar `node scripts/testar-regressao-cvd-divergence.cjs` e `./scripts/verificar-indicador.ps1 -Indicador cvd-divergence`. Registrar resultados e SHA-256.

## Evidência

- Revisão em desenvolvimento sobre `5ad6392`.
- SHA-256 `c4516445611d2c79d08bad1717b54eb0a463420fa6470a8d98586a14f9683877`.
- `node scripts/testar-regressao-cvd-divergence.cjs`: 16 grupos passaram. O teste novo de RSI falhou na revisão anterior e passou após a integração. Cobertura de pares por fonte, configuração individual, escala e coordenadas, sinais agrupados de alta/baixa, deduplicação, limites, uso único, dados indisponíveis, aquecimento e reavaliação.
- Comparação adicional da lógica de CVD com a revisão anterior do fonte em 96 cenários sintéticos (13.440 barras), com diferentes parâmetros de pivô, tolerância, distância, comparação, alta e interrupções. As sequências de eventos e os segmentos coincidiram para parâmetros idênticos.
- As funções nativas foram simuladas com valores controlados. A compilação e a paridade dos valores na plataforma estão pendentes na [tarefa 06](06-homologar-fontes-no-profit.md).
