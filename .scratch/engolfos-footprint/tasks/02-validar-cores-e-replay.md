# 02 — Conferir as cores no gráfico e no replay

Status: ready-for-human

Dependência: [01 — Compilar a regra e conferir os dados](01-validar-dados-e-compilacao.md).

## Aceite

Usar pares consecutivos para isolar as classes de dois candles, com Drible e Inside Bar desativados por `Habilitar<Classe> = False`. Usar `PeriodoMediaDelta = 0` em ENG-01 a ENG-09. Em ENG-10, usar a média ativa com `ConfirmacaoPosDivergencia = 0`. Em ENG-11, usar a média ativa e alternar os modos da classe pós-divergência exclusivamente em cinco minutos. Consultar a [revisão de sinais](07-selecionar-sinais.md).

- [ ] **ENG-01 a ENG-05.** Conferir DES e TRI nos dois lados, precedência do triplo, ausência de classe quando apenas o engolfo de volume qualificar, empate de volume, fechamento na borda anterior e dado ausente. Conferir que TRI é exclusivo de cinco minutos. Verificar cores e desativação conforme a especificação.
- [ ] **ENG-06 a ENG-08.** Comparar os pares da Aula 10 no WINQ24 de 05/07/2024. Dar prioridade a 11h15 → 11h20 e 14h05 → 14h10. Se o histórico estiver indisponível, registrar a limitação, consultar a referência visual e fazer a conferência numérica nos pares recentes da tarefa 01. Para o caso de 14h10, registrar se o fechamento do candle ficou abaixo da mínima anterior.
- [ ] **ENG-09.** Em replay, observar candle elegível ainda em formação, chegada do sucessor e pintura no candle original. Comparar com o histórico após recarga. Conferir também ausência de pintura em uma lacuna de horário, na virada do pregão e fora de gráfico temporal em minutos.
- [ ] **ENG-10.** Para pares elegíveis em WIN de 5 minutos, registrar os 20 deltas imediatamente anteriores ao par e calcular as duas médias em contratos, excluindo zeros e indisponíveis dos denominadores. Conferir um par que excede as duas médias, outro que falha em um lado e uma abertura em que a janela inclui o pregão anterior. Verificar também aquecimento com janela incompleta, menos de três amostras de um lado e empate no limite com os casos do PRD. Registrar médias, contagens e cor para os mesmos pares em histórico e replay.
- [ ] **ENG-11.** Conferir compra e venda após divergência com o primeiro saldo abaixo da média do seu lado. Alternar volume, spread e volume ou spread em pares com uma, ambas ou nenhuma das confirmações. Incluir fechamento no extremo, empate na média do segundo, amostra ausente no primeiro lado e amostra insuficiente no segundo. Registrar a prioridade sobre delta + volume, as cores `−2`, o modo `0`, e o candle pintado no histórico e no replay após a chegada do sucessor.
- [ ] **ENG-12.** Conferir que a sequência anteriormente classificada como divergência após dois deltas não publica D2, inclusive em coincidência com classes ainda habilitadas.
- [ ] **ENG-13.** Com média ativa, conferir venda após divergência compradora e compra após divergência vendedora, com os deltas do par no mesmo lado. Registrar a média do próprio lado, o extremo da primeira barra e o fechamento da segunda. Conferir casos com volume menor e segundo delta menor que o primeiro, desde que o segundo supere a média. Verificar ausência da cor quando houver empate no limite da média, fechamento no extremo, barra anterior sem divergência ou `PeriodoMediaDelta = 0`. Comparar a cor do segundo candle confirmado no histórico e no replay.
- [ ] **ENG-14.** Conferir que um reteste de rompimento anteriormente válido não publica RET.
- [ ] **ENG-15.** Registrar preço, delta acumulado e horário de origem e confirmação dos dois pivôs. Conferir compra, venda, empate, pivô pendente e interrupções no fluxo. Comparar a cor no candle de confirmação em histórico, replay e após recarga. Testar coincidência entre classes, paleta e `−2`.

| Campo | Registro |
| --- | --- |
| SHA-256 da revisão testada localmente | `62966289f9c6ca3c42603dd118945e3e584d7cb75cc543f478122b896d6f1935` |
| SHA-256 da revisão aplicada no Profit | Pendente |
| Versão do Profit, módulo, ativo e período | Pendente |
| Parâmetros por execução | Pendente |

| Caso | Data e horário | Cor esperada | Cor observada |
| --- | --- | --- | --- |
| ENG-01 a ENG-05 | | Conforme PRD | Pendente |
| ENG-06 a ENG-08 | | Conforme OHLC, quantidade e delta observados | Pendente |
| ENG-09 | | Confirmação no candle original e recarga idêntica | Pendente |
| ENG-10 | | Cor somente se ambos os deltas superarem as médias do próprio lado | Pendente |
| ENG-11 | | Cor pós-divergência no segundo candle confirmado se ele superar a média do seu lado e confirmar pelo modo selecionado | Pendente |
| ENG-12 | | Classe D2 retirada | Pendente |
| ENG-13 | | Cor no segundo candle confirmado quando o spread engolfa e o delta continua no lado anterior acima da média | Pendente |
| ENG-14 | | Classe RET retirada | Pendente |
| ENG-15 | | Cor na confirmação do segundo pivô com divergência do delta acumulado | Pendente |

## Evidência local

Na revisão anterior `5adda9a5b97b639088c7f7135437383de39a631ebeee2c14c9a52c4195239e5b`, o simulador passou nos 28 cenários originais, nas substituições e desativações das seis cores originais, nos 25 casos de média por lado, nos 46 casos de engolfo de delta pós-divergência, nos 35 casos de divergência após dois deltas e nos 34 casos de spread após divergência. Os testes passaram em 29 casos de reteste, 17 de divergência do delta acumulado e seis de prioridade, com confirmação e recarga simuladas.

Na revisão Price Action inicial, a regressão das oito classes de fluxo, paleta, conflitos e Price Action passou no [teste de evolução](04-implementar-price-action.md). A revisão com [controles de habilitação](06-habilitar-sinais.md) também passou. Na [revisão atual](07-selecionar-sinais.md), a regressão passou com as cinco classes de fluxo mantidas e os dois gatilhos de preço. A compilação e a pintura em histórico e replay reais ficam para o Profit.

[PRD](../prd.md) · [Replay de Mercado](https://ajuda.nelogica.com.br/hc/pt-br/articles/360043469772-Replay-de-Mercado)
