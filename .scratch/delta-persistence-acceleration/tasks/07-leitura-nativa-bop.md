# 07 — Leitura nativa e sincronização BOP

Status: validada localmente

Dependência: [06](06-consolidar-bop.md).

## Aceite

- [x] DPA-BOP-14 a 17. Implementar parâmetros, validade, chamada nativa sincronizada, sequência OHLC e deslocamento em ticks. Exercitar amplitude zero, configuração, histórico e limites, com BOP desabilitado reproduzindo a linha de base.

## Evidência

Regressão local em 21/12/2026. Conferidos N=2, 3, 5 e 50, direção, limiares, OHLC inválido, amplitude zero, lacunas, sessão, ausência de agressão e tick, BOP fora da faixa, configuração complementar inválida e BOP desligado. O adaptador simula retornos nativos e uma média aritmética de OHLC para verificar alinhamento temporal. A paridade real de `BalanceOfPower` permanece pendente em [11](11-homologar-bop-profit.md).
