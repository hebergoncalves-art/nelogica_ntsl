# PRD — Absorption & Exhaustion Engine

## Objetivo

Marcar possíveis falhas da agressão no WIN em regiões já conhecidas pelo SMC. A primeira entrega usa candles de 1 e 5 minutos e publica somente eventos com reação posterior confirmada.

## Aceitação

- **CA1.** A camada vem habilitada no perfil Estrito. Desligada, preserva o desenho e o comportamento anterior do SMC.
- **CA2.** O desvio da agressão é comparado com referências históricas do mesmo horário e lado. Candles sem dados suficientes ficam sem candidato.
- **CA3.** A camada reconhece absorção e exaustão em Order Blocks e Breakers de swing e em BSL/SSL. Sobreposições seguem a prioridade liquidez, Breaker e Order Block.
- **CA4.** Em confirmação, aparece um marcador com evento, lado da reação e família da região. O histórico preserva as horas do candidato e da confirmação e não antecipa a confirmação durante o replay.
- **CA5.** O alarme de ABS/EXH vem desligado e independe dos alertas gerais e de FVG. Ligado, dispara uma vez por nova confirmação elegível.

[Especificação](spec.md) · [Regressão local](tasks/01-regressao-smc.md) · [Validação no Profit](tasks/02-validar-profit.md)
