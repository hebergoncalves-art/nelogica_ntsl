# PRD — SMC Swing e Estrutura Interna

## Objetivo

Exibir no Profit Pro os rompimentos BOS e CHoCH da estrutura de swing da referência LuxAlgo. Quem usa o indicador deve conseguir conferir no gráfico a direção, o tipo, o candle e o nível de cada evento.

## Primeira entrega

- Detectar topos e fundos de swing confirmados e permitir exibir seus níveis para conferência.
- Exibir BOS e CHoCH de alta e de baixa no gráfico, com as marcações históricas.
- Comparar as duas plataformas em candles fechados com o mesmo histórico OHLC desde a inicialização.

## Segunda entrega

- Exibir BOS e CHoCH internos de alta e baixa com janela de 5 candles e filtro de confluência opcional.
- Usar a estrutura interna e a de swing no mesmo gráfico, com rótulos distintos e classificação independente.

## Terceira entrega

- Exibir os limites dos Order Blocks internos e de swing, com controles independentes de visibilidade e quantidade.
- Escolher o candle de origem e retirar blocos mitigados conforme os limites e a fonte de preço configurada.

## Quarta entrega

- Identificar topos e fundos confirmados de preços próximos com janela e sensibilidade próprias.
- Exibir `EQH` e `EQL` no candle de confirmação, no preço do segundo pivô.
- Conferir os pares e o candle de confirmação contra o LuxAlgo em candles fechados com o mesmo histórico OHLC.

## Quinta entrega

- Detectar Fair Value Gaps de alta e de baixa no período do gráfico, com filtro automático opcional.
- Exibir as cinco faixas ativas mais recentes, em verde para alta e vermelho para baixa. Ancorar a borda esquerda no candle central e a direita no candle de formação mais a extensão configurada.
- Remover a faixa quando o preço atravessar a borda oposta. Comparar direção, candle de formação, limites e candle de mitigação com o LuxAlgo.

## Sexta entrega

- Mostrar as zonas Premium, Equilibrium e Discount do intervalo de swing atual com rótulos e cores configuráveis.
- Atualizar os limites conforme surgem novos extremos e pivôs de swing.
- Comparar limites, origem e candle da atualização com o LuxAlgo.

## Sétima entrega

- Mostrar Breaker Blocks de swing nos modos de faixa 1 e 2 quando um Order Block romper em até três candles com um FVG sobreposto e sem repique na travessia.
- Marcar a inversão com os limites do Order Block original a partir do candle que confirma o FVG e retirar a faixa se o preço fechar além do limite na direção contrária.

FVG em outro período e níveis de outros períodos ficam para entregas posteriores.

## Alertas específicos

- Permitir ativar separadamente os alertas de CHoCH interno, BOS interno e Unicorn, em ambos os sentidos e com os desenhos ocultos.
- Avisar uma vez por sinal confirmado em tempo real, sem avisos na carga histórica.

## VWAPs ancoradas em eventos estruturais

- Exibir as VWAPs BOS, Sweep e Swing sobre os preços no modo padrão do SMC, com opções independentes e desligadas por padrão.
- A VWAP BOS segue o último BOS externo qualificado. A VWAP Sweep segue o último Grab ou Sweep que capture liquidez de Swing externo ou EQH/EQL. A VWAP Swing segue o último topo ou fundo externo aceito pelo motor estrutural.
- Cada linha começa a aparecer quando o evento é publicado. O cálculo inclui o candle de origem, atravessa pregões e troca de trecho quando surge uma âncora mais recente.
- A conferência deve reproduzir os valores calculados por candle e a mesma sequência de trocas no histórico e no Replay. [Especificação das VWAPs](spec.md#vwaps-ancoradas-em-eventos-estruturais)
- Permitir escolher a âncora original do BOS ou o extremo estrutural da perna que originou o rompimento, nos dois sentidos e inclusive com pivô de origem ainda em formação. Publicar somente após qualificação causal do BOS.
- Disponibilizar independentemente uma VWAP por OB swing ativo de alta qualidade, ancorada em sua origem, com filtros ajustáveis de ruptura, deslocamento, corpo e evidência de volume ou captura. Preservar os valores históricos já publicados. [Plano aprovado](plano-vwap-bos-ancora-estrutural.md).
- Permitir também exibir uma VWAP por OB swing ativo sem exigir a classificação de alta qualidade, até a quantidade de blocos de swing configurada.
- No modo todos, usar exatamente os mesmos OBs Swing confirmados que compõem as caixas visíveis, na mesma ordem. Priorizar a exibição de todas as curvas, inclusive em gráficos de 1 minuto.
- Após a publicação do OB swing, mostrar a trajetória visual da VWAP desde seu candle de origem até o candle atual. Exibir exclusivamente as curvas dos OBs ativos selecionados e retirar integralmente a curva quando o OB for invalidado ou sair da seleção. Manter os cálculos operacionais causais, sem publicar valores de decisão antes do evento.

## Mapa de liquidez e qualidade de POIs

- Oferecer dois controles independentes, inicialmente desligados, sobre o gráfico de preço do SMC.
- Mostrar níveis de calendário e sessão e destacar o candidato ativo mais próximo em cada direção, com origem, estado, idade, visitas, distância e quantidade aproximada. Preservar os consumidores atuais de capturas.
- Exibir no mapa o pico de volume relativo em quantidade da visita mais recente, com período configurável e conferência por candle fechado.
- Mostrar evidências quantitativas e frescor de Order Blocks e FVGs já detectados pelo SMC. A calibração de notas requer histórico real separado cronologicamente por família de POI.

## Telemetria para leitura do gráfico

- Oferecer um único painel opcional à esquerda do gráfico, com campos do resumo, da estrutura, das zonas e da liquidez em ordem fixa para leitura humana e OCR. Exibir fonte 5 quando o parâmetro de fonte valer 10, e dispor as linhas juntas. O box pode crescer para acomodar todos os campos.
- Publicar o retrato do último candle fechado na virada seguinte. Exibir os horários de origem, confirmação e publicação dos eventos estruturais para que a leitura da tela preserve a sequência conhecida em Replay.
- As VWAPs ancoradas continuam disponíveis no gráfico, com parâmetros próprios. A telemetria se concentra em estrutura, zonas e liquidez. Exibir valores indisponíveis com um estado explícito.
- Priorizar BOS e CHoCH no gráfico, reduzir rótulos repetidos de liquidez e manter acesso a legendas detalhadas. Uma única inserção deve disponibilizar estrutura, zonas e telemetria.
- Conferir fonte, alinhamento à esquerda, espaçamento, recorte, sobreposição e entradas exibidas no Profit Pro. Repetir a conferência num Replay e em uma recarga do mesmo histórico. [Tarefa de validação](tasks/25-validar-box-unico-profit.md)

[Especificação](spec.md) · [LuxAlgo SMC](https://www.luxalgo.com/library/indicator/smart-money-concepts-smc/)
