# PRD — Coloração de Engolfos no Footprint

## Objetivo

Destacar no gráfico de preços os candles confirmados em que um engolfo de delta coincide com um engolfo de spread, de volume ou dos dois. A cor identifica a combinação e o lado do delta. O operador pode usar a regra no estudo de histórico e replay do Profit Pro.

Com o filtro de média ativo, as combinações originais exigem que cada delta supere a média do seu lado. O sinal pós-divergência destaca a sequência em que o primeiro candle diverge da sua agressão e o segundo engolfa o delta anterior, supera a média do seu próprio lado e confirma por volume ou spread. VWAP, VPOC, liquidez e referências de ataque e defesa entram na leitura manual do Footprint.

A divergência após dois deltas destaca um candle divergente precedido por dois deltas no lado da divergência. A sequência usa os sinais dos deltas e o corpo do terceiro candle, independentemente de média, volume ou spread.

O engolfo de spread após divergência destaca o segundo candle quando o delta continua no lado da agressão anterior, supera a média e o fechamento engolfa o spread na mesma direção.

O reteste de rompimento destaca a recuperação do nível com delta favorável ou agressão contrária fraca. A divergência de delta acumulado compara preço e fluxo entre dois pivôs confirmados do mesmo tipo dentro do pregão.

## Critérios de aceitação

Usar pares sem a sequência de três candles para isolar as classes de dois candles em ENG-01 a ENG-11 e ENG-13. Usar `PeriodoMediaDelta = 0` em ENG-01 a ENG-09. Em ENG-10, usar a média ativa com `ConfirmacaoPosDivergencia = 0`. Em ENG-11, usar a média ativa e alternar os modos de confirmação.

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| ENG-01 | Delta passa de `−19.640` para `+34.600` | Engolfo de delta comprador. Só há pintura com spread alinhado ou expansão da quantidade. Manter o sinal, empatar a magnitude ou ter delta zero impede a pintura. |
| ENG-02 | Candle anterior de alta, faixa `100–110`, delta `+12.830`, quantidade `100.000`. Atual de baixa, fecha em `98` com máxima `109`, delta `−17.260`, quantidade `115.000` | Triplo vendedor. A máxima atual pode ficar abaixo da anterior. |
| ENG-03 | Repetir ENG-02 com fechamento atual em `100` ou quantidade em `100.000` | Com fechamento em `100`, delta + volume vendedor. Com quantidade empatada, delta + spread vendedor. |
| ENG-04 | Candle anterior de baixa, máxima `110`, delta `−500`, quantidade `1.000`. Atual de alta, fecha em `111`, delta `+700`, quantidade `1.001` | Triplo comprador. Variantes sem fechamento além da máxima ou sem expansão de quantidade isolam as duas classes compradoras. |
| ENG-05 | Expansão de quantidade com doji, corpo contrário ao delta, spread em desacordo ou OHLC ausente. Em outros pares, falta quantidade, falta agressão ou há lacuna de horário ou virada de pregão | Delta + volume usa o lado do delta nos quatro primeiros casos. A ausência de quantidade deixa delta + spread elegível. A ausência de agressão, a lacuna e a virada deixam o candle com a cor padrão. |
| ENG-06 | WINQ24 em 5 minutos em 05/07/2024, 11h15 → 11h20 | Conferir `−19,64 mil → +34,60 mil` no Footprint. Conferir OHLC e quantidade para determinar se o engolfo de delta recebe cor. |
| ENG-07 | Mesmo pregão, por volta de 13h20–13h25 | Conferir o delta vendedor em torno de `−46,8 mil`. Aplicar a regra ao par imediato. Os retestes e a comparação com múltiplas barras fazem parte da leitura da aula. |
| ENG-08 | Mesmo pregão, 14h05 → 14h10 | Conferir `+12,83 mil → −17,26 mil`, a expansão da quantidade e se o fechamento fica abaixo da mínima anterior. Registrar eventual diferença entre o OHLC e a regra de spread. |
| ENG-09 | Última barra em formação, chegada do sucessor e recarga do mesmo histórico | A cor aparece no candle avaliado quando confirmado. A nova última barra fica pendente. A recarga reproduz as mesmas cores com os mesmos dados e parâmetros. |
| ENG-10 | Médias de compra e venda em `100` e `150` contratos. Pares `−160 → +220`, `−130 → +220`, `+110 → −140` e `−150 → +220` | O primeiro par passa pelo filtro. Os demais ficam sem pintura. A referência exclui o par em avaliação e exige a janela completa com três amostras válidas de cada lado. |
| ENG-11 | Primeiro candle de alta com delta `−80` e segundo com `+220` acima da média compradora. Espelho de venda com primeiro candle de baixa com `+80` e segundo com `−220` acima da média vendedora | Verde na compra e vermelho na venda quando a confirmação escolhida ocorrer. O sinal usa a média do segundo lado mesmo se faltar amostra do primeiro lado. A pintura aparece somente no segundo candle confirmado. |
| ENG-12 | Sequência consecutiva `+5, +8, −1` com terceiro candle de alta, ou `−5, −8, +1` com terceiro candle de baixa | Verde na compra e vermelho na venda. A cor aparece apenas no terceiro candle confirmado e tem prioridade sobre o engolfo quando houver coincidência. A média ligada ou desligada dá o mesmo resultado. |
| ENG-13 | Candle de alta com delta `−600`, seguido de candle de baixa com delta `−180`, média vendedora de `150` e fechamento abaixo da mínima anterior. Espelho de compra com candle de baixa, delta `+600`, seguido de candle de alta com `+130`, média compradora de `100` e fechamento acima da máxima anterior. | Vermelho na venda e verde na compra, no segundo candle confirmado. A magnitude do primeiro delta e a quantidade negociada são livres. Empate na média ou fechamento no extremo anterior deixam o candle sem a cor do sinal. |
| ENG-14 | Topo local confirmado em `110`, rompimento com fechamento em `113` e delta acima da média compradora. Nos cinco candles seguintes, um reteste tem mínima `109`, fechamento `112` e delta `−60` com média vendedora de `150`. Espelhar no fundo para venda. | Verde no reteste de compra confirmado e vermelho no de venda. O prazo aceita o quinto candle e expira antes do sexto. Fechamento no lado contrário encerra a espera. |
| ENG-15 | Dois fundos confirmados no mesmo pregão em `100` e `95`, com deltas acumulados nas barras de origem de `−50` e `+70`. Espelhar com topo mais alto e acumulado mais baixo para venda. | Verde na confirmação compradora e vermelho na vendedora. Empates e interrupções da sequência de agressões entre os pivôs deixam a classe sem pintura. |

[Especificação](spec.md) · [Homologação de dados](tasks/01-validar-dados-e-compilacao.md) · [Homologação de cores e replay](tasks/02-validar-cores-e-replay.md)
