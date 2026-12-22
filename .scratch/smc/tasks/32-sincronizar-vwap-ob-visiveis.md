# 32 — Sincronizar VWAPs com os OB Swing visíveis

Status: ready-for-human

Em gráfico de 1 minuto com `MostrarVWAPTodosOBSwing=True` e `DesenharVWAPOBDesdeOrigem=True`, o usuário mostrou várias caixas Swing e uma curva verde dominante. Solicitou uma VWAP para todos os OBs Swing ativos exibidos.

- [x] Usar a lista confirmada do OB Swing à qual pertencem as caixas visíveis no modo todos, preservando ordem, origem e lado. O OB e a VWAP devem ser apresentados e removidos na mesma publicação de candle fechado.
- [x] Introduzir orçamento gráfico ajustável e distribuir segmentos entre as curvas, evitando que um único OB extenso ocupe o orçamento. Identificar cada curva por sua posição visual.
- [x] Testar correspondência entre a lista visual e as VWAPs em OHLC gerado, o comportamento intrabar, as opções de qualidade, o limite gráfico e a regeneração da visualização após invalidações.
- [x] Passar a regressão e registrar a revisão para validação no gráfico de 1 minuto do usuário.

## Evidência local

- V15 executou o SMC em 850 candles gerados por OHLC. Conferiu a identidade, posição, origem, lado, limites da caixa, valor final da VWAP e número de curvas para até cinco OBs Swing. Verificou também as mesmas cinco curvas com orçamento restrito a cinco segmentos e a estabilidade dos blocos confirmados durante alteração da barra aberta.
- V07–V14 preservaram as verificações de qualidade, múltiplas curvas, remoção, cálculo ponderado, limite e recarga. A regressão completa aprovou 128 cenários.
- `./scripts/verificar-indicador.ps1 -Indicador smc` concluiu a verificação estrutural. SHA-256 `75ccba974a78d17ff798ee92aed0a6006afca4390bac1e342e2a775041e3da5f`.
- A quantidade efetivamente renderizada pelo Profit Pro segue pendente na [tarefa 27](27-validar-vwap-estrutural-profit.md).
