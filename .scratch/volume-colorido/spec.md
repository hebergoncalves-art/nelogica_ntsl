# Especificação — Histograma de volume colorido

## Interface e cálculo por candle

- `nmedia(60)` define o período da média móvel aritmética de `Volume`. `AlertVolumeLimao(1)` habilita o alerta verde-limão quando for igual a 1.
- `Volume` é o volume financeiro fornecido pelo Profit para o ativo e o período gráfico selecionados. A classificação considera o candle atual, inclusive durante sua formação.
- `BarrasUniformes(True)` publica o valor 1 em todos os candles com espessura 2. Com `BarrasUniformes=False`, o Plot 1 recebe `Volume`. Os dois modos usam `SetPlotType(1, 1)` e a mesma cor por candle, definida por `SetPlotColor` no indicador.
- A referência é `Media(nmedia, Volume)` no candle anterior, acessada por `avg[1]`. São necessários `nmedia` candles anteriores e referência positiva, além de um período maior que zero.
- Com referência válida, testar primeiro `Volume >= 4.5 * avg[1]`. A cor é `clRed` e a chamada é `Alert(clRed)`.
- Caso contrário, testar `Volume >= 3.5 * avg[1]`. A cor é o valor original `1219071` (laranja). Chamar `Alert(clLime)` somente se `AlertVolumeLimao = 1`.
- Nas demais situações, usar `clSilver`. Os fatores 2,5 e 1,5 do trecho original estavam sem condições associadas; a versão em histograma conserva os dois níveis ativos. A cor é definida no próprio Plot 1.

## Casos esperados

Considerando uma média financeira anterior de 100, salvo onde indicado. Com `BarrasUniformes=True`, a altura é sempre 1. A tabela informa a altura no modo `BarrasUniformes=False`.

| Candle atual | Configuração ou referência | Altura | Cor | Chamada de alerta |
| --- | --- | ---: | --- | --- |
| 0 | Padrão | 0 | Cinza-prata | Nenhuma |
| 349 | Padrão | 349 | Cinza-prata | Nenhuma |
| 350 | Padrão | 350 | Laranja | Verde-limão |
| 449 | Padrão | 449 | Laranja | Verde-limão |
| 450 | Padrão | 450 | Vermelha | Vermelha |
| 600 | Padrão | 600 | Vermelha | Vermelha |
| 350 | `AlertVolumeLimao=0` | 350 | Laranja | Nenhuma |
| 450 | `AlertVolumeLimao=0` | 450 | Vermelha | Vermelha |
| 450 | Média anterior zero ou histórico insuficiente | 450 | Cinza-prata | Nenhuma |
| 450 | `nmedia=0` | 450 | Cinza-prata | Nenhuma |

O Profit Pro determina a entrega das notificações durante a execução. A compilação e o funcionamento dos alertas na estratégia de indicador precisam ser conferidos no terminal.

## Conferência da coloração em painel próprio

O usuário informou que a regra original de `PaintBar` funciona nos candles de preço, mas ao aplicá-la ao histograma auxiliar ela destaca somente o primeiro candle do dia. A versão com barras uniformes aplica a classificação por volume e a cor do Plot 1 na mesma estratégia. Comparar os candles destacados pelo painel com os destacados pela regra original no gráfico de preço, após o período de aquecimento e mantendo ativo, período e histórico iguais. O motivo específico da diferença ao aplicar a regra externa depende de conferência no Profit.

[Fonte NTSL](../../src/indicadores/volume-colorido.ntsl) · [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf)
