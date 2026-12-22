# PRD — Delta Persistence & Acceleration

## Objetivo

Medir a continuidade, a aceleração e a perda de pressão da agressão ao longo de sequências de candles fechados no Profit Pro. Exibir um histograma em janela própria e um box opcional legível pelo operador e por um agente de IA em capturas de tela. A homologação inicial usa WIN de vencimento fixo em 1 e 5 minutos.

## Decisões aprovadas

- Comparar duas janelas móveis adjacentes de N candles fechados consecutivos do mesmo pregão. A janela avança a cada fechamento.
- Medir persistência direcional, pressão relativa (delta dividido pela agressão total) e cadência líquida (delta médio por candle). Aplicar um modelo híbrido de classificação da evolução da pressão e da cadência.
- Parâmetros ajustáveis com padrões de 3 candles, persistência mínima de 60%, pressão absoluta mínima de 20%, variação mínima de pressão de 10 pontos percentuais e variação mínima de cadência de 20%.
- Classificar aceleração e desaceleração confirmadas ou parciais, estabilidade e divergência. Publicar estados próprios de início, inversão e perda de persistência, além de indisponibilidade e aquecimento.
- Histograma da pressão relativa, com sinal indicando o lado do saldo e cor indicando o estado. Telemetria opcional de cinco candles fechados com carimbos, métricas e diagnóstico.
- BOP nativo complementar e opcional, inicialmente desabilitado. Aplicar o mesmo período das janelas de fluxo e média aritmética, considerando o deslocamento em ticks para qualificar continuidade, desaceleração, perda de persistência e inversão. Preservar o histograma em janela própria e seus estados de agressão. Apresentar confirmação, evolução BOP e posição do preço por candle fechado, com marcadores opcionais nas transições relevantes.

## Critérios de aceitação

Nos exemplos DPA-01 a DPA-05, cada janela contém três candles fechados consecutivos e os parâmetros são os padrões. A comparação usa os valores sem arredondamento.

| Caso | Resultado esperado |
| --- | --- |
| DPA-01 | Três candles de compra/venda 65/35 produzem saldo +90, volume agressor 300, pressão +30%, cadência +30 e persistência compradora de 100%. O espelho vendedor preserva a persistência e inverte os sinais da pressão e cadência. |
| DPA-02 | A persistência exige pressão absoluta e proporção de candles do mesmo lado. Dois candles alinhados entre três passam pelo mínimo de 60%, um entre três falha. Delta zero com agressão positiva entra no denominador. Saldo agregado zero é neutro. |
| DPA-03 | Com a mesma dominância nas duas janelas, a matriz classifica as nove combinações de aumento, estabilidade e redução de pressão e cadência. As variações são orientadas pelo lado e os limiares são inclusivos. |
| DPA-04 | Na janela anterior com compra/venda 350/150 por candle e na recente com 650/350 por candle, a pressão passa de +40% a +30%, a cadência de +200 a +300, a variação é −10 p.p. e +50%, e o estado é `DIVERGENCIA`. O espelho vendedor produz o mesmo estado e variações orientadas. |
| DPA-05 | Início, inversão e perda de persistência resultam em estados próprios. Duas janelas sem dominância produzem `SEM_PERSISTENCIA`. As variações orientadas são indisponíveis nesses estados. |
| DPA-06 | Nas primeiras N−1 barras válidas, as métricas de janela são indisponíveis. Entre N e 2N−1 barras válidas, a janela recente é publicada com `AQUECIMENTO`. A evolução completa aparece a partir de 2N barras válidas. |
| DPA-07 | Virada de data, lacuna intradiária, data/hora inválida e agressão inválida reiniciam a sequência. Agressão inválida, configuração inválida e período incompatível produzem `INDISPONIVEL` com motivo explícito. |
| DPA-08 | A última barra fica sem histograma provisório. O estado e os dados dos candles fechados permanecem iguais durante ticks da barra em formação. Recarga, reavaliação e Replay reproduzem o resultado para dados e parâmetros iguais. |
| DPA-09 | Histograma assinado e colorido por estado, linha zero, ponto para pressão zero válida, lacunas quando o resultado é indisponível. Ocultar o box preserva o histograma. |
| DPA-10 | Box com cinco candles fechados em ordem decrescente, carimbos, fechamento, dominância, pressão, persistência, cadência, variações orientadas, estado e diagnóstico. Um agente de IA extrai os campos exibidos em duas capturas com zooms distintos. |
| DPA-11 | Fonte compila no Profit, dados de agressão são conferidos com Footprint em quantidade e os cálculos, histórico e Replay são homologados com revisão, SHA-256, versão, módulo, ticker, período, parâmetros e evidência registrada. |

## Critérios complementares do BOP

Os vinte critérios DPA-BOP-01 a DPA-BOP-20, as matrizes, parâmetros e exemplos numéricos estão descritos no [plano de integração aprovado](plano-balanca-do-poder.md#casos-de-referência-para-os-testes). Cobrem simetria de compra/venda, confirmação parcial e completa, desacordo, disponibilidade, limites, aquecimento, modo desativado, publicação causal, desenho, paridade nativa e contribuição incremental.

[Especificação](spec.md) · [Tarefas](tasks/01-janelas-e-persistencia.md) · [Plano](https://chatgpt.com/space/page_302252401f588191a61f58b3ec9d1b96) · [Roadmap](https://chatgpt.com/space/page_15e6edcf0568819182d8508f97682a8b)
