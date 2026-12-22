# Especificação — Histograma para regra de coloração

- Estratégia de Indicadores, sem parâmetros de entrada.
- A cada candle, `Plot(1)` publica o valor constante 1. `SetPlotType(1, 1)` define o histograma e `SetPlotWidth(1, 2)` define a espessura.
- A aparência inicial segue as propriedades do indicador, com a coloração controlável pelo Profit. Ajustar a altura do painel para obter a faixa visual compacta.
- Casos esperados: candles de alta, baixa e abertura igual ao fechamento têm a mesma altura; uma regra com `PaintBar` altera a cor das barras correspondentes quando aplicada ao histograma.

[Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf) · [Regras de Coloração](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407284467227-Regras-de-Colora%C3%A7%C3%A3o)
