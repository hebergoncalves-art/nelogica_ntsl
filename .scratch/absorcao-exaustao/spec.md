# Especificação — Absorption & Exhaustion Engine

## Entrada e referência

- `HabilitarAbsorcaoExaustao(True)` habilita a camada por padrão no SMC para gráficos de 1 e 5 minutos. Cada instância usa somente a série do ativo e do período do gráfico. A primeira calibração é no WIN.
- Em candles fechados, ler as agressões da compra e da venda. Ambas devem ser não negativas, com soma positiva e OHLC válido. O delta normalizado é a diferença dividida pela soma. O ATR de Wilder usa 14 True Ranges e é lido antes de incorporar o candle candidato.
- Usar a data e o horário das barras do Profit. Comparar, por lado, com a faixa de 30 minutos dos dez pregões anteriores carregados. Exigir 30 observações em cinco pregões distintos ou mais. A mediana usa o par central quando a quantidade é par. O percentil do perfil usa o posto `ceil(percentil × total / 100)`. Calcular a referência uma vez por faixa, lado e data. O pregão atual nunca integra a referência.

## Perfis de sensibilidade

`PerfilAbsorcaoExaustao(0)` seleciona o perfil Estrito por padrão. Valores fora de 0 a 2 usam o Balanceado.

| Critério | Estrito 0 | Balanceado 1 | Sensível 2 |
| --- | ---: | ---: | ---: |
| ABS · percentil mínimo da agressão | 90 | 85 | 80 |
| ABS · módulo mínimo do delta | 35% | 30% | 25% |
| ABS · eficiência máxima | 0,50 | 0,60 | 0,75 |
| EXH · fração máxima da agressão anterior | 70% | 80% | 90% |
| Prazo inclusivo da reação em candles | 3 | 5 | 7 |
| Deslocamento mínimo da reação em ATR | 0,35 | 0,35 | 0,25 |

## Contexto e eventos

- Ler somente regiões ativas antes do candle. Considerar Order Blocks de swing, Breakers estruturais de swing e Breakers legados quando calculados pelo modo do SMC, além dos níveis públicos de BSL/SSL. A camada pode calcular OB de swing com o desenho oculto. Os Breakers e níveis de liquidez seguem a configuração dos respectivos módulos.
- Em zona de oferta ou demanda, exigir interseção e fechamento na borda distal ou para dentro. Em BSL/SSL, exigir varredura de pelo menos um tick e fechamento de volta no nível ou para dentro. Se houver sobreposição, selecionar liquidez, Breaker e Order Block, nessa ordem. Na mesma família, escolher a ativação mais recente e preservar a primeira região examinada no empate.
- **ABS.** Aplicar os limites de percentil, módulo do delta e eficiência do perfil. A eficiência é `(abs(fechamento − abertura) / ATR anterior) / (abs(delta normalizado) + 0,05)`.
- **EXH.** Com delta do lado do teste, procurar o teste válido mais recente da mesma região nos cinco candles anteriores do pregão, posterior à ativação. O teste anterior de liquidez pode tocar o nível sem varrê-lo. Exigir novo extremo de pelo menos um tick e agressão atual limitada pela fração do perfil e pela mediana horária.
- Manter um candidato por lado até confirmação ou cancelamento. Até o último candle do prazo do perfil, confirmar se o preço fechar além do extremo oposto do candidato e atingir o deslocamento mínimo do perfil a partir do fechamento dele. Congelar o ATR no candidato. Cancelar se fechar além do extremo na direção agressora, mudar o pregão ou esgotar o prazo.
- Publicar na primeira barra que torna o fechamento da reação observável, no ciclo existente do SMC. Exibir `ABS` ou `EXH`, compra ou venda e a família da região. Guardar os últimos 100 eventos com data, horas do candidato e da confirmação, lado, tipo e região identificada pela ativação e limites.

## Alarme

- `AlertasAbsorcaoExaustao(False)` controla um único alarme para ABS e EXH, independente de `AlertasSMC` e `AlertasFVG`. Quando ligado, cada novo sinal confirmado pode emitir `Alert` na publicação, em verde para reação compradora e em vermelho para reação vendedora.
- Suprimir o alarme durante a carga histórica, inclusive na primeira avaliação da última barra carregada. Avaliar notificações a partir da primeira barra nova. Reavaliações intrabar preservam a publicação única. [Estratégias de Alarme do Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407277046171-Estrat%C3%A9gias-de-Alarme)

[Manual da Nelogica — compra](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=220) · [Venda](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=221)
