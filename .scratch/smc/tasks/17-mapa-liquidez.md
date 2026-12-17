# 17 — Mapa de liquidez

Status: ready-for-human

- L01: tocar um nível em dois candles consecutivos e sair antes de um terceiro toque. Esperar duas visitas e soma da quantidade de todos os candles que intersectaram a faixa. Reavaliar o último candle e recarregar.
- L02: romper um nível e recuperar no candle seguinte, testar também expiração e gap sem interseção. Esperar estado pendente seguido de Sweep, ou desfecho terminal, sem visita fictícia em gap.
- L03: formar dois pregões e virar a semana. Conferir PDH/PDL, PWH/PWL, ORH/ORL, sessões incompletas, virada à meia-noite e coincidência de fontes ao mesmo tick.
- L04: comparar os cinco modos legados, alertas e VWAP, inclusive com o novo mapa ligado. Conferir a seleção dos níveis ativos mais próximos acima e abaixo e a classificação pelo swing confirmado.

## Validação no Profit Pro

Compilação e Replay pendentes. Ativar `HabilitarMapaLiquidez=True` no modo 0. Preencher `InicioSessaoLQ`, `FimSessaoLQ` e `IntervaloSessaoLQ` para as fontes de calendário. Testar o Opening Range de 30 minutos em um gráfico intradiário cuja duração do candle divida a janela. Registrar SHA-256, versão do Profit, ativo, tick, período, horários, histórico e o resultado dos casos. Medir a carga no mesmo intervalo com o mapa e a qualidade desligados, cada um ligado isoladamente e ambos ligados.

Para a revisão com RVOL, consultar o SHA-256 e os casos complementares na [tarefa 19](19-rvol-mapa-liquidez.md).

## Evidência local

- `ML01` a `ML03` cobrem visitas, quantidade, estados, recarga, calendário, aliases e os dois candidatos DOL.
- `MQ01` compara os cinco modos com a revisão anterior e `MQ02` mede as quatro configurações. Medianas em 1.310 candles no simulador, desligados 1.319,3 ms, mapa 1.906,7 ms, qualidade 1.399,3 ms, ambos 1.749,2 ms.
- SHA-256 `450131c8a081bca4c33fb031ac0bd5368c3c12f28e8f52614705356f3d2a43fe`.
