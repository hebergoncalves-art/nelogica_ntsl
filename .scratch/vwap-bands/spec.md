# Especificação — VWAP Bands diária

- O indicador usa o ativo do gráfico e tem uma entrada decimal, `DV`, com padrão `0,50`. Inserir sobre os preços em gráficos de minutos.
- O centro segue `VWAP(1)`. Cada par de bandas tem afastamento `n × DV × σ`, com `n` de 1 a 3. Com `DV ≤ 0` ou quantidade acumulada igual a zero, omitir as bandas. Com quantidade positiva e desvio zero, elas coincidem com o centro.
- A revisão inicial usa a dispersão populacional do preço típico `(máxima + mínima + fechamento) / 3`, ponderada por `Quantity`. Usar `SampleVWAP` para as seis bandas somente após a comparação intradiária da tarefa 01. O indicador mantém `VWAP(1)` como centro nos dois cálculos.
- Na dispersão por candle, a média ponderada e a soma ponderada dos desvios quadráticos são atualizadas por recorrência. Dividir essa soma pela quantidade total e tomar a raiz quadrada. Cada reavaliação parte dos acumuladores do candle anterior e incorpora o candle atual uma vez. A primeira barra da data abre novos acumuladores. Se o histórico começar no meio do primeiro pregão carregado, a dispersão por candle usa apenas os candles disponíveis naquele dia. Os níveis desse cálculo podem variar com o período gráfico.
- Alternar dois conjuntos de sete plots nos pregões consecutivos. O conjunto inativo fica sem valor em cada barra. Testar três datas consecutivas para verificar a reutilização do primeiro conjunto e a quebra visual entre todos os dias.

## Casos de referência

| Caso | Resultado esperado |
| --- | --- |
| Preços típicos 100 e 104, com quantidades 1 e 3 | Média ponderada 103, variância 3 e σ = √3 |
| Mesma amostra, `DV = 0,50` | Afastamentos de aproximadamente 0,8660, 1,7321 e 2,5981 do centro |
| Segundo candle reavaliado com quantidade 1 e depois 3 | Quantidade total final 4 e σ = √3. Reavaliar outra vez com quantidade 3 conserva ambos |
| Primeiro candle de outra data, preço típico 110 e quantidade 2 | Quantidade total 2, média 110 e σ = 0 |
| Primeiro candle sem quantidade | Sem bandas até que exista quantidade acumulada positiva |

[Manual NTSL — VWAP](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=406) · [SampleVWAP](https://ajuda.nelogica.com.br/hc/pt-br/articles/49763221329691-SampleVWAP)
