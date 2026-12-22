# 06 — Verificar Weis Wave nativa

Status: ready-for-human (comparação opcional com a Weis Wave nativa, após a autorização da implementação interna).

Fonte de diagnóstico: [sonda-weis-wave.ntsl](../sonda-weis-wave.ntsl). Inserir no subgráfico Weis Wave. O Plot 1 exibe a onda nativa; o Plot 2 exibe a onda anterior deslocada uma barra; o Plot 3 exibe o saldo de agressão por candle. Usar a janela de dados para anotar os valores enquanto o Replay avança e compará-los após a virada e depois da recarga. O Detector de Topos e Fundos nativo no gráfico de preço ajuda na comparação da direção, sem servir como prova de causalidade por si só.

O interpretador local aceitou a estrutura da sonda. A compilação, os valores e a estabilidade da função nativa dependem da execução no Profit.

- [ ] AE-16. Compilar a sonda e comparar com `Nelogica - Weis Wave` e Detector de Topos e Fundos, ambos de período 3.
- [ ] Em Replay de WIN fixo nos períodos 1 e 5 minutos, anotar pelo menos duas ondas de alta e duas de baixa, incluindo acumulação, extremo de preço, virada observada, sinal e valor do retorno, unidade contra o saldo financeiro/quantidade e eventual atualização de candles anteriores.
- [ ] Registrar os valores dos mesmos candles no momento de fechamento, após a virada e após recarga, com data e hora. Confirmar a existência ou ausência de aviso de alteração retroativa do compilador e o momento em que uma onda fica estável.
- [ ] Determinar se o valor e a direção de uma onda confirmada podem ser reconstruídos com dados já disponíveis no instante de sua confirmação. Se não, registrar a limitação e revisar a estratégia de leitura com o operador antes de ativar WW ABS/EXH.

| Campo | Evidência |
| --- | --- |
| SHA-256 da sonda | `cd15d55b13ea44d26d870de4fab09997ad543062083083585e83be25c78d55d3` |
| Versão e módulo do Profit | Pendente |
| Ativo, período e datas do Replay | Pendente |
| Compilação e aviso | Pendente |
| Valores registrados, direção e unidade da WW | Pendente |
| Paridade após recarga | Pendente |
