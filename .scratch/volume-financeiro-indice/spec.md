# Especificação — Volume Financeiro WIN + IND

## Comportamento

- O indicador é uma **Estratégia de Indicadores** para gráficos de minutos. Ao inserir no Profit, escolher uma nova janela abaixo dos preços.
- `Mini` e `Cheio` são entradas nativas de ativo do feed `feedBMF`. Os padrões `WINFUT` e `INDFUT` seguem a rolagem de cada série contínua no Profit. Contratos com vencimento específico podem ser selecionados nas propriedades. O total cobre apenas o par selecionado.
- As duas entradas usam o período do gráfico. A data e a hora de abertura de cada série precisam coincidir com as do candle processado. O fonte depende do alinhamento das séries pelo Profit e a duração deve ser conferida no Editor de Estratégias.
- A cada avaliação do candle, o indicador plota a soma dos dois volumes financeiros nativos na primeira série, em reais, com histograma branco. Isso inclui a barra em formação quando os dois candles correspondentes já estiverem presentes. O indicador usa o volume já negociado.
- Em gráfico de outro tipo, com tickers iguais ou com fechamento não positivo em uma das séries, o indicador suprime o plot. O volume zero é um valor válido. O fechamento permite descartar um dado vazio, mas não comprova o horário. A regra de lacunas só estará validada se o Profit deixar de fornecer valor para a janela ausente, em vez de repetir dados de outra barra.

## Resultados esperados para validação

| Entrada no mesmo intervalo | Resultado no gráfico |
| --- | --- |
| Mini R$ 100 milhões e cheio R$ 20 milhões | Barra branca de R$ 120 milhões |
| Mini R$ 100 milhões e cheio presente com R$ 0 | Barra branca de R$ 100 milhões |
| Mini presente e cheio ausente ou com candle de outro horário | Lacuna |
| Mesmo ticker nos dois seletores | Histograma suprimido |
| Candle aberto, mini em R$ 100 milhões e cheio passa de R$ 20 milhões para R$ 25 milhões | Barra atual passa de R$ 120 milhões para R$ 125 milhões |

Os valores acima ilustram os casos. Registrar os valores reais observados no Profit nas tarefas.

[Manual NTSL — Asset](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=16) · [Séries históricas](https://ajuda.nelogica.com.br/hc/pt-br/articles/360047164712-S%C3%A9ries-hist%C3%B3ricas) · [Informações do candle](https://ajuda.nelogica.com.br/hc/pt-br/articles/360044287532-Como-visualizar-as-informa%C3%A7%C3%B5es-de-cada-candle-no-gr%C3%A1fico)
