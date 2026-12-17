# 15 — Implementar e testar as VWAPs ancoradas

## Aceitação

- [x] Integrar os três parâmetros desligados por padrão. Consumir os eventos estruturais e de liquidez do SMC e publicar as linhas com as regras descritas na [spec](../spec.md#vwaps-ancoradas-em-eventos-estruturais).
- [x] Verificar o valor de referência 103, as origens dos eventos, as exclusões, o tratamento de quantidade zero e a reavaliação intrabar no simulador.
- [x] Aprovar toda a regressão do SMC e registrar a revisão verificada para a [validação no Profit](16-validar-vwaps-ancoradas-profit.md).

## Evidência local

- `node scripts/testar-regressao-smc.cjs` aprovou os 98 cenários. V01 a V04 cobrem os três tipos de âncora, a publicação, o cálculo ponderado, a persistência entre pregões, a reavaliação e a paridade com a revisão anterior nos cinco modos testados, com as VWAPs desligadas.
- `./scripts/verificar-indicador.ps1 -Indicador smc` confirmou a estrutura do fonte. SHA-256 `1fc9b08935a73746f8cb3f999bd3af4bbf7408747985af25655a20da1bb8b3fd`.
