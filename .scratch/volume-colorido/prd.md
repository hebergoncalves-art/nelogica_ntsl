# PRD — Histograma de volume colorido

Exibir em um painel próprio do Profit Pro as expansões do volume financeiro em relação à média móvel dos candles anteriores. A classificação e os alertas seguem os dois níveis ativos da regra de coloração fornecida. O painel usa barras uniformes por padrão e permite exibir a altura proporcional ao volume financeiro.

## Critérios de aceitação

- **VC-1.** Exibir um histograma de barras uniformes e finas na configuração inicial, com a opção de altura proporcional ao volume financeiro do próprio candle. A classificação deve coincidir entre os dois modos.
- **VC-2.** Colorir em vermelho os volumes a partir de 4,5 vezes a média anterior e em laranja os volumes a partir de 3,5 vezes e abaixo de 4,5 vezes. A cor dos demais candles é cinza-prata.
- **VC-3.** Preservar a média de 60 períodos por padrão, o alerta vermelho e o parâmetro que habilita o alerta verde-limão da segunda faixa. Suspender os destaques e alertas enquanto a referência estiver indisponível ou for zero.
- **VC-4.** Compilar como Estratégia de Indicadores e conferir as barras e as condições de alerta no Profit Pro.

[Especificação](spec.md) · [Validação](tasks/01-validar-histograma.md)
