# 04 — Evoluir a regra com Price Action e classificação híbrida

Status: validada localmente

## Critérios

- [x] Implementar PA-01 a PA-06, incluindo controles causais e parâmetros descritos na especificação.
- [x] Implementar PA-07 a PA-09, com detecção independente, resolução de conflito, confluência e paleta parametrizável.
- [x] Conferir PA-10 e a regressão representativa das oito classes originais de fluxo conforme a nova política de classificação.
- [x] Executar a regressão local do fonte NTSL por suas saídas de pintura e rótulo e verificar a estratégia de alarme exportada.
- [x] Registrar a revisão do fonte e os resultados locais.

## Evidência local

18/12/2026. Fonte `4c35e49b8e358d21e97850ee44ebbcab65f397a3c50040d5c14a6bceedc08074`. Alarme exportado `06ae0414d38b91a200d3cc56b28f51844b3d4d2582227ff6fe494f12acbbd589`.

- `./scripts/verificar-indicador.ps1 -Indicador engolfos-footprint` passou.
- `node scripts/testar-regressao-engolfos-footprint.cjs` executou o próprio fonte no interpretador local. Passaram as seis classes nos dois sentidos, modos de Drible, casos de limite, causalidade, confluência, conflitos, prioridades, cores por família e personalizadas, desativação, rótulos e replay/recarga simulados. Também passaram as oito classes de fluxo, casos da média e disponibilidade de componentes.
- `./scripts/exportar-alarme-hebim-profit.ps1` gerou a estratégia e a regressão recebeu o arquivo exportado como argumento. Passaram a equivalência de cor/alerta direcionais, desativação, conflito silencioso, cor cinza personalizada direcional, carga silenciosa e disparo único.
- As suítes de SMC, Delta Efficiency, CVD Divergence, Delta Persistence & Acceleration e Absorption/Exhaustion passaram com a extensão do interpretador compartilhado.

A compilação no Editor de Estratégias, a renderização de coloração com rótulos e a comparação com dados reais ficam para a [homologação no Profit](05-validar-price-action-profit.md).
