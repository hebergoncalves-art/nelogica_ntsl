# Especificação — Coloração de Engolfos no Footprint

## Dados e confirmação

- Criar uma **Regra de Coloração** no Editor de Estratégias e aplicá-la ao preço. Usar gráfico temporal intradiário em minutos do contrato com vencimento definido. A referência de homologação é WIN em 5 minutos.
- Usar o candle em avaliação e os predecessores imediatos exigidos por cada classe. Cada par adjacente da sequência deve ter a mesma data de pregão e diferença entre horários de abertura igual ao intervalo gráfico. O candle mais recente aguarda a chegada do sucessor. Na reavaliação, `PaintBar` atua no candle que confirmou.
- Delta usa `AgressionVolBuy − AgressionVolSell`. Os volumes de agressão devem ser não negativos, com pelo menos um lado positivo por candle, como na leitura do histograma. Deltas de sinais opostos e magnitude atual estritamente maior confirmam o engolfo. O sinal atual define o lado. Dois totais positivos iguais dão delta zero válido e insuficiente para engolfar.
- Volume usa `Quantity` dos dois candles. Exigir quantidades positivas e quantidade atual estritamente superior. Zero é insuficiente para comprovar a disponibilidade de volume em um par com inversão de delta.
- Spread usa OHLC válido dos dois candles, com mínima positiva e abertura e fechamento dentro da faixa. A compra exige corpo anterior de baixa, atual de alta e fechamento acima da máxima anterior. A venda exige corpo anterior de alta, atual de baixa e fechamento abaixo da mínima anterior. O extremo oposto do candle atual não precisa ultrapassar o anterior.

## Filtro de média do delta

- `PeriodoMediaDelta` inicia em `20`. Valores a partir de `6` definem o tamanho da janela. `0` desliga o filtro. Outros valores deixam os sinais de engolfo sem pintura.
- Para o candle `t`, usar uma janela de `N` candles fechados de `t − (N + 1)` até `t − 2`. A referência pode atravessar o pregão, no mesmo contrato e período. Deltas indisponíveis e zeros ocupam suas posições na janela e ficam fora das somas e contagens. Exigir janela completa e pelo menos três deltas válidos para cada média usada.
- A média compradora usa os deltas positivos e a média vendedora usa as magnitudes dos deltas negativos. Nas combinações originais, a magnitude de cada delta do par deve ser estritamente maior que a média do seu próprio lado. Aplicar o filtro antes de classificar a cor. Somar as quatro séries de magnitudes e contagens com `Summation` e ler os resultados com deslocamento de dois candles. [Somatório na NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=515)

## Engolfo após divergência

- O primeiro candle tem divergência quando fecha acima da abertura com delta negativo ou abaixo da abertura com delta positivo. O segundo deve inverter o sinal, superar a magnitude do primeiro e ficar estritamente acima da média do próprio lado. Exigir três observações válidas apenas para a média do segundo lado. O primeiro pode divergir com qualquer magnitude válida.
- `ConfirmacaoPosDivergencia` aceita `1` para volume maior em contratos, `2` para spread com corpo do segundo alinhado e fechamento além do extremo anterior, `3` para volume ou spread e `0` para desligar a classe. O padrão é `3`. No modo de spread, a compra usa a máxima anterior e a venda usa a mínima anterior. A classe pós-divergência exige o filtro de média ativo.
- Usar o sinal do segundo delta para escolher a cor. Entre os engolfos, a classe pós-divergência tem prioridade. A pintura ocorre no segundo candle confirmado.

## Engolfo de spread após divergência

- Avaliar um par consecutivo e válido do mesmo pregão. Na venda, o predecessor tem corpo de alta e delta negativo. O segundo tem corpo de baixa, delta negativo de magnitude estritamente acima da média vendedora e fechamento abaixo da mínima anterior. Na compra, o predecessor tem corpo de baixa e delta positivo. O segundo tem corpo de alta, delta positivo estritamente acima da média compradora e fechamento acima da máxima anterior.
- Usar a janela existente de média, encerrada antes do par, com pelo menos três deltas válidos do lado do segundo. A magnitude do primeiro delta e a quantidade negociada são livres. A classe exige `PeriodoMediaDelta` ativo e aplica a cor no segundo candle confirmado. As cores próprias aceitam a mesma configuração dos demais sinais.

## Divergência após dois deltas

- Em três candles consecutivos do mesmo pregão, exigir dados de agressão válidos nos três e abertura e fechamento válidos no terceiro. A compra exige dois deltas positivos seguidos de um candle de alta com delta negativo. A venda exige dois deltas negativos seguidos de um candle de baixa com delta positivo. O corpo dos dois primeiros candles é livre.
- Aplicar aos deltas de qualquer magnitude válida, independentemente de `PeriodoMediaDelta`, volume e spread. Pintar somente o terceiro candle confirmado. Quando a sequência também confirmar um engolfo, a cor segue o lado da divergência do terceiro candle.

## Pivôs locais, reteste e delta acumulado

- `BarrasPivoFluxo = 2` define a largura de cada margem do pivô. Exigir OHLC válido em candles consecutivos do mesmo pregão. O candidato deve ter máxima estritamente acima ou mínima estritamente abaixo das duas margens. Guardar o preço, o índice e o delta acumulado na origem do pivô ao confirmar. O rompimento usa os pivôs já disponíveis na barra anterior.
- Na compra, armar quando o fechamento cruzar acima do último topo com delta comprador acima da média compradora. Na venda, cruzar abaixo do último fundo com delta vendedor de magnitude acima da média vendedora. Congelar o nível e manter um rompimento armado por vez. Um novo rompimento qualificado substitui o anterior depois de avaliar o reteste. Cada pivô arma uma vez.
- `PrazoRetesteRompimento = 5` conta candles a partir do primeiro após o rompimento e inclui o último do prazo. Para compra, aceitar toque ou penetração do nível pela mínima e exigir fechamento acima do nível. Para venda, usar máxima e fechamento abaixo. Aceitar delta favorável, zero com agressões válidas ou delta contrário de magnitude estritamente abaixo da média do próprio lado. O primeiro reteste válido consome o rompimento, inclusive quando outra classe escolhe a cor. Fechamento do lado contrário, OHLC ausente, lacuna, virada ou vencimento encerram a espera. Um fechamento no nível mantém a espera. Prazo zero desliga o reteste. A armação exige `PeriodoMediaDelta` ativo.
- Somar o delta em contratos no segmento de candles fechados do mesmo pregão com agressão disponível. Reiniciar após lacuna, virada ou dado de agressão indisponível. A divergência compradora exige fundo mais baixo com acumulado mais alto na origem. A vendedora exige topo mais alto com acumulado mais baixo. Comparar com o último pivô do mesmo tipo quando as duas origens pertencem ao segmento atual. Pintar a confirmação do segundo pivô. Empate ou divergências opostas na mesma confirmação deixam a classe acumulada sem pintura. Essa classe funciona com a média desligada. [Cumulative Delta no Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/360048688752-Cumulative-Delta)

## Classificação e parâmetros

| Prioridade | Condição | Compra | Venda |
| --- | --- | --- | --- |
| 1 | Divergência após dois deltas no lado da divergência | `CorDivergenciaDoisDeltasCompra` | `CorDivergenciaDoisDeltasVenda` |
| 2 | Engolfo de spread após divergência com continuidade do delta | `CorSpreadPosDivergenciaCompra` | `CorSpreadPosDivergenciaVenda` |
| 3 | Engolfo após divergência com a confirmação escolhida | `CorDeltaPosDivergenciaCompra` | `CorDeltaPosDivergenciaVenda` |
| 4 | Delta, volume e spread confirmados com delta e spread alinhados | `CorTriploCompra` | `CorTriploVenda` |
| 5 | Delta e spread confirmados no mesmo lado | `CorDeltaSpreadCompra` | `CorDeltaSpreadVenda` |
| 6 | Delta e volume confirmados | `CorDeltaVolumeCompra` | `CorDeltaVolumeVenda` |
| 7 | Reteste confirmado do nível rompido | `CorRetesteCompra` | `CorRetesteVenda` |
| 8 | Divergência de delta acumulado entre pivôs | `CorDivergenciaAcumuladoCompra` | `CorDivergenciaAcumuladoVenda` |

- Todos os sinais de compra usam verde `#31D65C` e todos os sinais de venda usam vermelho `#F05252`. O valor `−2` desliga o sinal daquele lado. Qualquer outro valor no parâmetro aplica a cor fixa do lado. A prioridade é aplicada antes do controle de pintura e cada candle recebe no máximo uma cor.
- A disponibilidade dos componentes é independente. OHLC ausente ou spread contrário ao delta ainda permite delta + volume. Quantidade ausente ainda permite delta + spread. Um par sem delta válido, com lacuna de horário ou de datas diferentes fica sem pintura.

## Conferência

Os casos do PRD são lidos pelo resultado visível da regra. Para conferência no Profit, usar os dados de preço do gráfico, o saldo no Footprint em **Quantidade** e o painel de **Volume Quantidade** no mesmo intervalo. A equivalência da fonte de agressão depende da homologação no Profit. Se o WINQ24 antigo estiver indisponível, manter o recorte da aula como evidência visual e usar um pregão recente acessível em histórico e replay para a conferência em contratos.

[PRD](prd.md) · [Regras de Coloração](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407284467227-Regras-de-Colora%C3%A7%C3%A3o) · [Séries OHLC e Quantity](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=15) · [Fluxo de execução NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=13)

## Alarme

Gerar a Estratégia de Alarme usando `./scripts/exportar-alarme-hebim-profit.ps1 -Destino <arquivo.ntsl>`. O exportador usa a mesma regra que seleciona a cor. `Alert` recebe a cor da classe que pintaria o candle. Habilitar o alarme no Gerenciador do Profit com os mesmos parâmetros, ativo e período da coloração, na modalidade **Ao satisfazer condição**.

O alarme observa a transição para a barra seguinte e espera que o candle anterior seja reavaliado como fechado. A primeira barra estabelece a referência sem alerta. Reavaliações na mesma barra, recuos, saltos e sinais desativados em `−2` ficam silenciosos. [Homologação do alarme](tasks/03-validar-alarmes.md) · [Estratégias de Alarme](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407277046171-Estrat%C3%A9gias-de-Alarme)
