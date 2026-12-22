# 29 — Verificar desenho retroativo da VWAP de OB Swing

Status: ready-for-human

O usuário deseja ver a curva desde o candle de origem de cada OB Swing assim que o OB for confirmado. O trecho anterior à confirmação deve aparecer somente quando a informação estiver disponível, como objeto gráfico calculado a partir dos candles fechados. Os valores de decisão publicados e a origem permanecem congelados; o trecho desenhado antes da confirmação é uma reconstrução retrospectiva para leitura visual.

A função `LineSegment` documentada pela Nelogica aceita preços, datas e horários históricos como coordenadas. O projeto já registrou falhas visuais com desenhos em laço (ver [canais estruturais](../../canais-estruturais/tasks/01-motor-canais.md)). É necessário conferir a renderização de chamadas repetidas no Profit instalado antes de escolher a arquitetura da curva completa; cada VWAP exige um segmento por par de candles consecutivos.

## Sonda gráfica

Fonte [sonda-vwap-tracado-origem.ntsl](../sonda-vwap-tracado-origem.ntsl). A sonda calcula quatro pontos de uma VWAP desde quatro candles fechados atrás e desenha duas cópias deslocadas verticalmente:

- Ciano, `L1`, `L2`, `L3`, emitidas pela mesma chamada de `LineSegment` em laço.
- Verde, `F1`, `F2`, `F3`, emitidas por três chamadas fixas independentes.

- [x] Compilar a sonda como indicador e aplicar ao gráfico com candles históricos e quantidade positiva. O usuário enviou captura após a compilação.
- [x] Conferir os segmentos de cada curva. A captura mostra F1, F2 e F3 verdes, e somente L3 ciano; a chamada em laço sobrescreve os segmentos anteriores nesta instalação.
- [ ] Avançar um candle no Replay e registrar se todos os segmentos são substituídos corretamente, sem resíduos. Registrar versão e captura do Profit.

Evidência local: o interpretador do SMC executou a sonda com sete candles sintéticos, emitiu os seis segmentos esperados no último candle e confirmou igualdade dos deslocamentos e coordenadas entre as duas curvas. A captura do usuário evidencia a limitação de renderização das chamadas em laço. A verificação da substituição no Replay e a versão exata do Profit permanecem pendentes.

Seguir com chamadas fixas independentes, conforme a [tarefa 30](30-implementar-tracado-vwap-origem.md).

Referência: [Notas de atualização da NTSL — LineSegment](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias).
