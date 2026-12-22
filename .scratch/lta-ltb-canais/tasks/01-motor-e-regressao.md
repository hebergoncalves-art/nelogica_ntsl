# 01 — Motor de seis canais e regressão

Status: validada localmente

## Aceite

- [x] LT-01 a LT-06 implementados em `src/indicadores/lta-ltb-canais.ntsl`.
- [x] Regressão do fonte real pela interface de segmentos para formação, largura, revisões, BOS, visibilidade, projeções, histórico e causalidade.
- [x] Executar o verificador estrutural e registrar SHA-256.

## Evidência

- `node scripts/testar-regressao-lta-ltb-canais.cjs` passou os nove grupos de regressão, inclusive seis canais simultâneos com 138 segmentos, janelas 20/10/5, invariância intrabar, BOS, reinício após invalidação, geometria espelhada e tick de 5 pontos.
- `node scripts/testar-regressao-canais-estruturais.cjs` passou os onze grupos de regressão do indicador anterior.
- `./scripts/verificar-indicador.ps1 -Indicador lta-ltb-canais` concluiu com SHA-256 `5b49e9eaef41f0fa73468211130420267ef0bc10bd155a565d00b317bd04eb0a` (V1).
- A execução no interpretador local confirma as chamadas publicadas pelo fonte. A compilação NTSL real e o comportamento do renderizador estão pendentes da [tarefa 02](02-validar-profit.md).
