# PRD — VWAP Bands diária

## Objetivo

Ler a distância do preço em relação à VWAP diária no próprio gráfico de candles de minutos do Profit Pro.

## Aceitação

- **CA1.** Uma Estratégia de Indicadores compila e sobrepõe a VWAP diária em azul, três bandas superiores em vermelho e três inferiores em verde.
- **CA2.** Com `DV = 0,50`, os afastamentos são ±0,5σ, ±1σ e ±1,5σ. Com `1,00`, dobram. Com `DV ≤ 0`, aparece somente a VWAP.
- **CA3.** As linhas aparecem nos pregões carregados e reiniciam na abertura sem ligar um pregão ao seguinte. O valor da primeira barra está disponível.
- **CA4.** Os valores acompanham o candle aberto e se consolidam no fechamento. Reavaliar os mesmos dados intrabar preserva o resultado.

[Especificação](spec.md) · [Conferência do cálculo nativo](tasks/01-conferir-sample-vwap.md) · [Validação do indicador](tasks/02-validar-vwap-bands.md)
