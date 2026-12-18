# 24 — Consolidar o box de telemetria

Status: ready-for-human

Depende da telemetria do candle fechado e da revisão r2 de [legibilidade](22-legibilidade-smc.md).

- Retirar `PaginaTelemetria` e exibir os dados das antigas páginas 0, 1 e 2 no box único. Preservar os campos e sua disponibilidade, condensar nomes e agrupar estados sem evento.
- Solicitar fonte 5 com `TamanhoFonteTelemetria=10`. Alinhar à esquerda com recuo configurável de 64 candles, limitado ao histórico. A altura do bloco acompanha a quantidade de informações.
- Retirar os textos de VWAPs e âncoras da telemetria. Conservar os três controles, cálculos e plots de VWAP no gráfico.

## Evidências da r3

- `node scripts/testar-regressao-smc.cjs` passou nos 118 cenários. T01 a T06 conferem o box, sua estabilidade, os campos, a fonte e a paridade das VWAPs.
- A comparação das variantes Indicador r2 e r3 reproduziu os campos das antigas páginas 0, 1 e 2 em 850 candles, totalizando 25.473 registros lógicos iguais após normalizar as abreviações e a apresentação. Os plots VWAP também coincidiram.
- SHA-256 do fonte r3 `592f33aaf10e74108a142564ee64a6c414297747f1d57e305aad63952b7e5f43`.
- SHA-256 da variante Indicador r3 `4cd0175e60040184f508e01025439ba3540511d56d1cd203d0f40e82a313e2eb`.
- A posição exata, a fonte e o espaçamento em tela dependem da [conferência no Profit](25-validar-box-unico-profit.md).
