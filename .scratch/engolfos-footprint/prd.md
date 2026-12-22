# PRD — Coloração de Engolfos no Footprint

## Objetivo

Colorir candles confirmados no gráfico de preços do Profit Pro conforme os sinais que o operador selecionou após sua avaliação em gráfico. Usar Price Action e fluxo de modo híbrido, cores por família, rótulos individuais, confluência e conflito.

A revisão mantém sete classes, com controle individual `Habilitar<Classe>`.

| Sinal | Período | Direção |
| --- | --- | --- |
| Delta + Spread (DES) | Gráficos de minutos | Delta e spread alinhados |
| Engolfo triplo (TRI) | Somente 5 minutos | Delta, spread e volume |
| Delta após divergência (DPD) | Somente 5 minutos | Direção do delta atual |
| Spread após divergência (SPD) | Gráficos de minutos | Direção do delta atual |
| Divergência de delta acumulado (CVD) | Gráficos de minutos | Divergência entre preço e acumulado |
| Drible da Vaca (DV) | Gráficos de minutos | Direção inversa à sequência original |
| Inside Bar (IB) | Gráficos de minutos | Direção do rompimento da mãe |

As classes Delta + Volume, Divergência após dois deltas, Reteste, Liquidity Grab, Deslocamento, Engolfo de corpo e Pin Bar foram retiradas do algoritmo.

No Drible da Vaca, a sequência original de alta produz venda (dourado) e a sequência de baixa produz compra (Azul Royal). A inversão vale no modo clássico e no confirmado. Cores, posição do rótulo, confluência e alarmes usam essa direção.

## Critérios de aceitação — fluxo

Isolar cada classe pelos controles booleanos, espelhar compra e venda e incluir o candle sucessor da confirmação. Os IDs originais são preservados nos casos aplicáveis.

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| ENG-01 | Delta passa de `−19.640` para `+34.600` | Qualificar conforme spread, expansão de quantidade, período e média. Manter o sinal, empatar a magnitude ou ter delta zero impede o engolfo. |
| ENG-02 | Em 5 minutos, candle anterior de alta, faixa `100–110`, delta `+12.830`, quantidade `100.000`. Atual de baixa, fecha em `98`, máxima `109`, delta `−17.260`, quantidade `115.000` | `TRI` vendedor. A máxima atual pode ficar abaixo da anterior. |
| ENG-03 | Repetir ENG-02 com fechamento atual em `100` ou quantidade igual a `100.000` | Com fechamento em 100, sem classe de engolfo. Com quantidade empatada e spread alinhado, `DES` vendedor. |
| ENG-04 | Em 5 minutos, candle anterior de baixa, máxima 110, delta −500, quantidade 1.000. Atual de alta, fecha em 111, delta +700, quantidade 1.001 | `TRI` comprador. Sem expansão da quantidade, `DES`. Com expansão e sem spread alinhado, sem classe de engolfo. |
| ENG-05 | Expansão de quantidade com doji, corpo contrário ao delta, spread em desacordo ou OHLC ausente. Em outras variantes, falta quantidade, agressão ou continuidade entre candles | Os quatro primeiros casos ficam sem engolfo. Quantidade ausente permite `DES` se os demais critérios forem válidos. Agressão ausente, lacuna e virada impedem os engolfos. |
| ENG-06 a ENG-08 | Referências de WINQ24 de 05/07/2024 em 5 minutos, 11h15–11h20, 13h20–13h25 e 14h05–14h10 | Conferir OHLC, delta e quantidade do Footprint no par imediato, aplicando os critérios de `TRI` ou `DES`. Usar pregão recente se o histórico antigo estiver indisponível. |
| ENG-09 | Última barra em formação, chegada do sucessor e recarga do mesmo histórico | Pintar apenas a barra confirmada e reproduzir a classificação na recarga. |
| ENG-10 | Médias de compra e venda em 100 e 150 contratos. Pares `−160 → +220`, `−130 → +220`, `+110 → −140` e `−150 → +220` | O primeiro passa o filtro das duas médias. Os demais ficam sem engolfo nesses casos isolados. |
| ENG-11 | Candle de alta com delta −80 e segundo com +220 acima da média compradora, com volume ou spread confirmado | `DPD` lilás na compra em 5 minutos. Espelho magenta na venda. Em outros períodos o DPD fica indisponível. |
| ENG-12 | Sequência original de divergência após dois deltas | Sem publicação da classe D2 retirada. |
| ENG-13 | Candle de alta com delta −600 seguido de candle de baixa, delta −180, média vendedora 150 e fechamento abaixo da mínima anterior | `SPD` magenta na venda e lilás no espelho comprador, em qualquer gráfico de minutos. Empate na média ou no fechamento do extremo impede esse sinal. |
| ENG-14 | Reteste após rompimento, conforme classificação anterior | Sem publicação da classe RET retirada. |
| ENG-15 | Dois fundos confirmados no mesmo pregão em 100 e 95, delta acumulado na origem −50 e +70 | `CVD` turquesa na confirmação de compra e rosa no espelho vendedor. Empates ou interrupções do fluxo impedem a classe. |

## Critérios de aceitação — Price Action, classificação e período

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| PA-01 | Corpos `100/105, 105/110, 110/115, 115/120, 120/117` válidos e consecutivos | `DV` de **venda**, dourado, na quinta barra fechada. No modo confirmado, aguardar fechamento acima da máxima do quinto dentro do prazo. A sequência espelhada publica compra, Azul Royal. Dojis, sobreposição ou lacuna invalidam a sequência. |
| PA-02, PA-03, PA-04 e PA-06 | Casos anteriormente classificados como Liquidity Grab, Engolfo de corpo, Pin Bar e Deslocamento | As classes LG, EC, PB e DIS não são publicadas e não participam de conflito ou confluência por classe. |
| PA-05 | Mãe H=110, L=100; inside H=108, L=102; candle seguinte fecha 111 sem penetração do outro extremo | `IB` de compra. Espelho para venda. Confirmar prazo, mãe original, toque exato e cancelamento bilateral. |
| PA-07 | Drible ou Inside Bar e classe ativa de fluxo alinhada à direção publicada, ou delta acima da média com expansão de quantidade | Rótulo com `+`. Ausência de fluxo ou empate nas referências mantém o rótulo simples. |
| PA-08 | Drible invertido e fluxo ativo em direções opostas, ou quaisquer sinais ativos opostos | Cinza `CONFLITO`, sem alerta direcional. |
| PA-09 | Classes coincidentes, cores padrão e personalizadas, rótulos ligados e desligados | Uma cor e um rótulo da classificação prioritária. A ausência de sinal conserva a cor do gráfico. |
| PA-10 | Em formação, fechamento, recarga e replay; geração de alarme | Sem sinal intrabar. A regra e o alarme têm a mesma classificação direcional na confirmação. |
| PA-11 | Alternar os sete parâmetros `Habilitar<Classe>` nos dois lados | As classes desativadas saem da seleção e da confluência por classe, liberando outras classes qualificadas. |
| PA-12 | Mesmas sequências de TRI e DPD em 1, 2, 3, 5, 10 e 15 minutos | TRI e DPD qualificam apenas em 5 minutos. Um triplo fora de cinco minutos não é reclassificado como Delta + Spread. O filtro direto de confluência por delta e quantidade continua elegível. Os outros cinco sinais qualificam nos gráficos de minutos conforme suas condições. |

[Especificação](spec.md) · [Revisão local](tasks/07-selecionar-sinais.md) · [Homologação no Profit](tasks/05-validar-price-action-profit.md) · [Plano inicial](plano-price-action.md)
