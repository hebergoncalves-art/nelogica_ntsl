# PRD — Dk Variações

Aplicar ao gráfico de preço do próprio ativo uma grade de variações percentuais em relação ao fechamento do mês anterior. O operador consegue localizar o preço frente à referência e examinar, no Footprint, o volume e a reação nas mesmas regiões. A mesma estratégia pode ser aplicada separadamente ao gráfico de cada ativo do painel intermercados.

## Entrega

- Uma instância abre com o zero mensal e dez pares de níveis de ±1% a ±10%, substituindo as dez instâncias da aula. O modo Único permite conferir um par isolado.
- Cada instância seleciona um ciclo, com opções diária, semanal e mensal. O fechamento do ciclo anterior permanece fixo ao longo do ciclo atual. Para sobrepor ciclos, aplicar uma instância por ciclo.
- As bandas laranja ficam horizontais e a linha de 0% em fúcsia recebe uma identificação discreta. A virada separa os dois patamares visualmente. O cálculo usa preços teóricos por padrão e permite alinhar o desenho ao tick, com os dois valores disponíveis no diagnóstico.
- O preset destina-se ao Footprint de 600 minutos e à conferência em 60 minutos. Volume por preço, delta e Trade Detector ficam nas ferramentas nativas. Filtro de proximidade, confluência e alertas ficam para uma etapa posterior.

## Aceitação

- **DV-01 — Referência.** No Profit, os três ciclos usam o fechamento do período anterior do gráfico. Conferir histórico, abertura com gap, fim de semana ou feriado, disponibilidade tardia e atualização em tempo real.
- **DV-02 — Cálculo.** A base 144.095 produz os pares da aula. Conferir modo Único, quantidade de bandas, visibilidade do zero, alinhamento ao tick e mensagens para entradas inválidas.
- **DV-03 — Desenho.** A grade aparece sobre o preço em uma instância, começa no primeiro candle válido e termina no último do ciclo, sem diagonais. Conferir também um ciclo de candle único e recarga do histórico.
- **DV-04 — Evidência.** Vincular os resultados ao SHA-256 e ao build e licença do terminal. Conferir visualmente WINV25 em 01/09/2025 quando a série estiver disponível. Registrar contrato, série, ajustes, período gráfico, parâmetros e diferenças observadas.

[Referência da aula no Notion](https://app.notion.com/p/dkvaria-es-FootprintDiario-4314c87fc98880c1962ae66b3fd267df) · [Especificação e casos](spec.md) · [Tarefas](tasks/)
