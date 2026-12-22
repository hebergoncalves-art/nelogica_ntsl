# Especificação — Coloração de Engolfos no Footprint

## Dados e confirmação

- Criar uma **Regra de Coloração** no Editor de Estratégias e aplicá-la ao gráfico temporal intradiário de minutos. O contrato WIN com vencimento definido é a referência de homologação.
- Cada par adjacente de uma sequência deve ter a mesma data de pregão e diferença entre horários de abertura igual a `GraphicOffset()`. O candle mais recente aguarda a chegada do sucessor. Na reavaliação, `PaintBar` atua na barra que confirmou.
- Delta usa `AgressionVolBuy − AgressionVolSell`. Os volumes de agressão devem ser não negativos, com pelo menos um lado positivo por candle. Deltas de sinais opostos e magnitude atual estritamente maior confirmam o engolfo. O sinal do delta atual define a direção do fluxo. Dois totais positivos iguais dão delta zero válido e insuficiente para engolfar.
- Volume usa `Quantity` dos dois candles. Exigir quantidade anterior positiva e atual estritamente superior para expansão.
- Spread usa OHLC válido dos dois candles, com mínima positiva e abertura e fechamento dentro da faixa. Para compra, exigir corpo anterior de baixa, atual de alta e fechamento acima da máxima anterior. Para venda, usar as condições espelhadas. O extremo oposto do candle atual é livre.
- `GraphicInterval() = itMinute` autoriza a regra. O triplo e o delta pós-divergência qualificam exclusivamente se `GraphicOffset() = 5`. O filtro atua antes da resolução dos sinais e da confluência.

## Filtro de média do delta

- `PeriodoMediaDelta(20)`. Valores a partir de 6 definem a janela. `0` desliga o filtro de médias exigido para Delta + Spread e Triplo. Os demais valores impedem a qualificação desses engolfos.
- Para o candle `t`, usar N candles fechados de `t − (N + 1)` até `t − 2`. A janela pode atravessar o pregão no mesmo contrato e período. Deltas indisponíveis e zeros ocupam suas posições e ficam fora das somas e contagens. Exigir janela completa e pelo menos três deltas válidos para cada média usada.
- A média compradora usa deltas positivos e a vendedora usa magnitudes negativas. Para Delta + Spread e Triplo, a magnitude de cada delta do par deve superar estritamente a média de seu próprio lado quando o filtro está ativo. Calcular somas e contagens por `Summation` com deslocamento de dois candles para a referência. [Manual NTSL — Summation](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=515).

## Classes de fluxo

### Delta + Spread (DES) e Engolfo Triplo (TRI)

- Exigir par consecutivo com agressões disponíveis, inversão do delta com magnitude crescente, filtro de média quando ativo e spread alinhado na direção do delta.
- Com expansão de quantidade, classificar exclusivamente como `TRI` em cinco minutos. Fora de cinco minutos, o engolfo triplo fica indisponível para seleção e confluência por classe. Uma barra com os três componentes conserva a classificação de triplo e não é reclassificada como `DES`.
- Sem expansão de quantidade, classificar como `DES` em qualquer gráfico de minutos. Quantidade ausente permite a classe se o spread e o delta qualificarem. Sem spread válido e alinhado, esses dois engolfos não qualificam.

### Delta após divergência (DPD)

- Exclusivo do gráfico de cinco minutos. O primeiro candle diverge quando fecha acima da abertura com delta negativo ou abaixo da abertura com delta positivo. O segundo deve inverter o delta, superar a magnitude anterior e a média de seu próprio lado. Exigir três observações válidas apenas para a média do segundo lado. O primeiro delta divergente pode ter qualquer magnitude válida.
- `ConfirmacaoPosDivergencia(3)` aceita 1 para expansão de volume, 2 para corpo do segundo alinhado e fechamento além do extremo anterior, 3 para volume ou spread e 0 para desligar a classe.
- A média deve estar ativa. Usar a direção do segundo delta e publicar no segundo candle confirmado.

### Engolfo de Spread após divergência (SPD)

- Avaliar um par consecutivo com agressões disponíveis. Na compra, candle anterior de baixa com delta positivo e segundo de alta com delta positivo, fechamento acima da máxima anterior e magnitude atual estritamente maior que a média compradora. Na venda, espelhar as condições.
- A classe exige média ativa e pelo menos três deltas válidos para o lado do segundo candle. As magnitudes do primeiro delta e da quantidade são livres. Disponível nos gráficos de minutos.

### Divergência de delta acumulado (CVD)

- `BarrasPivoFluxo(2)` define a largura de cada margem de um pivô. Exigir OHLC válido em candles consecutivos do mesmo pregão. O candidato deve ter máxima estritamente acima ou mínima estritamente abaixo das duas margens. Guardar preço, índice e saldo acumulado na origem do pivô ao confirmá-lo. Valor zero ou inferior desliga a detecção de pivôs.
- Somar o delta em contratos no segmento de candles fechados do mesmo pregão com agressão disponível. Reiniciar após lacuna, virada ou dado de agressão indisponível.
- A compra exige fundo mais baixo e acumulado mais alto na origem. A venda exige topo mais alto e acumulado mais baixo. Comparar com o último pivô do mesmo tipo quando as duas origens pertencem ao segmento atual. Publicar na confirmação do segundo pivô. Empates deixam a classe sem sinal. Divergências ativas opostas na mesma confirmação qualificam conflito. A classe funciona com a média desligada e nos gráficos de minutos. [Cumulative Delta no Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/360048688752-Cumulative-Delta).

## Price Action

Os dois gatilhos de preço são independentes da disponibilidade de agressão. Suas referências pendentes reiniciam após lacuna, virada ou OHLC inválido.

### Drible da Vaca (DV) com direção invertida

- Identificar quatro corpos de alta ordenados e sem sobreposição (`Open` do sucessor >= `Close` do anterior), seguidos de corpo de baixa. O espelho usa quatro corpos de baixa e o quinto de alta. Empate na fronteira dos corpos conta como contato. Doji invalida a sequência.
- `ModoDrible(1)` publica o **lado oposto** à sequência original no quinto candle confirmado. Quatro candles de alta mais correção de baixa publicam **venda**. Quatro candles de baixa mais correção de alta publicam **compra**.
- `ModoDrible(2)` guarda os extremos do quinto candle e aguarda confirmação da estrutura original em até `PrazoDrible(3)` candles posteriores, inclusive o último. Em uma sequência de alta, fechamento acima da máxima do quinto confirma **venda**; fechamento abaixo da mínima cancela a espera. Em uma sequência de baixa, fechamento abaixo da mínima confirma **compra**; fechamento acima da máxima cancela a espera. Empates no extremo mantêm a espera. Uma sequência nova substitui a antiga após a avaliação da pendência.
- `ModoDrible(0)` desliga a detecção. Prazo menor que 1 desliga o modo confirmado. O lado invertido seleciona a cor de compra ou venda, a posição do rótulo, a confluência, o conflito e a cor do alarme.

### Inside Bar rompido (IB)

- O segundo candle tem máxima estritamente menor e mínima estritamente maior que a mãe. Congelar os extremos da mãe. Preservar a mãe original quando surgem inside bars aninhados enquanto a espera está ativa.
- Nos `PrazoInside(3)` candles posteriores, publicar compra no primeiro fechamento acima da máxima da mãe e venda abaixo da mínima. Toque exato mantém a espera. Penetração dos dois extremos na mesma barra cancela a espera antes de qualificar. Prazo inclusivo; menor que 1 desliga a classe.

## Classificação híbrida e parâmetros

As classes restantes, em ordem de prioridade em cada grupo, usam os parâmetros e a paleta abaixo.

| Grupo | Sinal e rótulo | Parâmetro de habilitação | Período | Compra | Venda |
| --- | --- | --- | --- | --- | --- |
| Fluxo | Spread após divergência (SPD) | `HabilitarSpreadPosDivergencia` | Minutos | Lilás `#B5A1FF` | Magenta `#E66AB6` |
| Fluxo | Delta após divergência (DPD) | `HabilitarDeltaPosDivergencia` | 5 min | Lilás `#B5A1FF` | Magenta `#E66AB6` |
| Fluxo | Engolfo triplo (TRI) | `HabilitarTriplo` | 5 min | Verde `#31D65C` | Vermelho `#F05252` |
| Fluxo | Delta + Spread (DES) | `HabilitarDeltaSpread` | Minutos | Azul `#39BDF8` | Laranja `#F59E42` |
| Fluxo | Divergência acumulada (CVD) | `HabilitarDivergenciaAcumulado` | Minutos | Turquesa `#53D8C4` | Rosa `#F896B7` |
| Preço | Drible invertido (DV) | `HabilitarDrible` | Minutos | Azul Royal `#7398FF` | Dourado `#EACB58` |
| Preço | Inside Bar (IB) | `HabilitarInsideBar` | Minutos | Verde menta `#A7E8B0` | Âmbar `#DFAE64` |

- Cada parâmetro de habilitação é `True` por padrão e controla os dois lados. `False` elimina a classe da prioridade, conflito, confluência por classe, pintura e alarme. Cada classe tem `Cor<Classe>Compra` e `Cor<Classe>Venda`. `−1` usa a paleta padrão, `−2` desativa o lado, e um valor não negativo personaliza a cor. Outros valores negativos usam a paleta.
- Calcular candidatos antes de selecionar uma única cor. Se tiver sinais ativos de compra e venda na mesma confirmação, publicar cinza `#A1A1AA` com rótulo `CONFLITO` e lado zero.
- Para direções alinhadas, o preço tem precedência e escolhe DV antes de IB. Sem preço ativo, usar a prioridade da tabela para o fluxo. A classe de fluxo vencedora com a cor desativada em `−2` mantém a cor original quando só houver fluxo e sem conflito.
- O preço vencedor recebe `+` se houver classe de fluxo ativa na direção publicada ou delta válido dessa direção estritamente acima da média do próprio lado, quantidade anterior positiva, quantidade atual maior e par consecutivo. `PeriodoMediaDelta=0` desliga a confirmação alternativa de delta e quantidade. Uma classe fora do período permitido não confirma confluência por classe, mas o filtro direto de delta e quantidade continua disponível. Delta contrário sozinho não cria conflito.
- `MostrarRotulos(True)` controla rótulos direcionais, `TamanhoFonteRotulo(8)` limitado a 5–20. Usar posição 0 na compra, posição 2 na venda e no conflito. Conflito permanece rotulado. Cada candle confirmado recebe no máximo uma cor e um texto.
- A revisão elimina do código e dos parâmetros os sinais Delta + Volume, Divergência após dois deltas, Reteste, Liquidity Grab, Deslocamento, Engolfo de corpo e Pin Bar.

## Alarme e homologação

Gerar a Estratégia de Alarme com `./scripts/exportar-alarme-hebim-profit.ps1 -Destino <arquivo.ntsl>`. A seleção comum entrega a cor e a direção da mesma regra. O alarme observa a transição para a barra seguinte e aguarda a reavaliação da anterior como fechada. Carga inicial, recuos, saltos, repetição intrabar, conflitos, classes desativadas e indisponíveis por período ficam silenciosos.

No Profit, usar o gráfico com dados de preço, Footprint em Quantidade e Volume Quantidade. Comparar histórico e replay, inclusive gráficos de 1, 5 e 15 minutos, com a mesma revisão e parâmetros. Conferir `PaintBar` e a renderização dos rótulos `PlotText` diretamente na Regra de Coloração. A compilação e a renderização exigem homologação no Editor de Estratégias.

[PRD](prd.md) · [Plano histórico](plano-price-action.md) · [Homologação](tasks/05-validar-price-action-profit.md) · [Revisão de sinais](tasks/07-selecionar-sinais.md) · [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=5)
