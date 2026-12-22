# Especificação — CVD Divergence

## Entrada e dados

Estratégia de Indicadores independente em gráficos temporais em minutos. Homologação inicial no Profit Pro, WIN de vencimento fixo, 1 e 5 minutos. As séries escalares nativas são `AccAgressSaldo(TipoCVD)`, `RSI(PeriodoRSI, TipoRSI)` e `BalanceOfPower(PeriodoBOP, TipoMediaBOP)`, avaliadas por fechamento. A paridade com os indicadores nativos depende de validação na plataforma. Os extremos intrabar dos candles do CVD nativo não são expostos pela função de saldo acumulado.

| Parâmetro | Padrão | Regra |
| --- | ---: | --- |
| `PeriodoPivo` | 3 | Inteiro de 1 a 20, número de vizinhos de cada lado. |
| `ToleranciaBarras` | 2 | Inteiro de 0 a 10, distância máxima entre pivôs de preço e de cada fonte. |
| `MaxBarrasEntrePivos` | 60 | Inteiro de 1 a 500, distância máxima da referência de preço. |
| `TipoCVD` | 1 | 0 financeiro, 1 quantidade, 2 negócios. |
| `DetectarAltista` | True | Habilita a divergência regular altista para todas as fontes habilitadas. |
| `ModoExibicao` | 0 | 0 para preço, 1 para painel CVD, 2 para painel RSI e 3 para painel BOP. |
| `MostrarLinhas` | True | Liga os pivôs divergentes na escala escolhida. |
| `ModoComparacao` | 1 | 1 compara com a referência estrutural mais extrema. 0 preserva a comparação consecutiva da primeira revisão. |
| `MostrarDiagnostico` | False | Exibe disponibilidade das fontes e, para CVD em modo preço, motivo da última avaliação de topo. |
| `HabilitarCVD` | True | Habilita os sinais e a série CVD. |
| `HabilitarRSI` | False | Habilita os sinais e a série RSI. |
| `HabilitarBalancaPoder` | False | Habilita os sinais e a série BOP. |
| `PeriodoRSI` | 14 | Inteiro positivo. |
| `TipoRSI` | 0 | 0 clássico, 1 simples. |
| `PeriodoBOP` | 14 | Inteiro positivo. |
| `TipoMediaBOP` | 0 | 0 aritmética, 1 exponencial, 2 Welles Wilder, 3 ponderada. |

## Cálculo e publicação

1. Validar configuração comum, gráfico, data/hora e OHLC. Manter trechos independentes por fonte. Validar CVD com agressões não negativas e soma positiva. RSI e BOP exigem respectivamente pelo menos `PeriodoRSI + 1` e `PeriodoBOP` candles de histórico e valores nas respectivas faixas inclusivas de 0 a 100 e -1 a 1. Zero é válido nas três fontes. Parâmetros inválidos de uma fonte impedem apenas essa fonte. Configuração comum inválida, data nova, lacuna ou OHLC inválido rompem todos os trechos aplicáveis. Uma fonte inválida quebra seu próprio trecho. O cálculo nativo de RSI e BOP é contínuo e segue a inicialização do terminal.
2. Na barra de publicação `t`, o último candle fechado é `t-1`. Um pivô de origem `o = t-1-N` é confirmado se for estritamente maior (topo) ou menor (fundo) que os `N` vizinhos de cada lado. Preço usa máximas e mínimas, cada fonte usa a respectiva série fechada. Cada janela precisa estar inteiramente em um trecho válido da fonte. Extremos iguais aos vizinhos são rejeitados.
3. Para o pivô de preço de origem `p = t-1-N-T`, aguardar todos os candidatos da fonte no intervalo inclusivo `[p-T,p+T]`, com `T = ToleranciaBarras`. Considerar somente pivôs confirmados do mesmo tipo e trecho, com origem posterior à do último pivô associado da mesma fonte e lado. Escolher a menor distância absoluta e, em igualdade, a origem mais antiga. Processar pivôs de preço em ordem de origem. O uso único pode ser conferido nos últimos `2*T` pares por publicação, pois origem de preço mais antiga tem mesmo seu último candidato anterior ao primeiro candidato atual.
4. No modo estrutural, buscar os pares anteriormente publicados da mesma fonte e lado no intervalo de origem `p2 - MaxBarrasEntrePivos` até `p2 - 1`, restritos ao trecho contínuo válido. Selecionar o maior topo de preço ou menor fundo de preço, com preferência pelo mais recente em empate. Pivôs internos, inclusive sem associação, não substituem uma referência estrutural mais extrema ainda válida. No modo consecutivo, usar o pivô de preço imediatamente anterior se pareado. Se não tiver associação, interromper a comparação até dois novos pivôs sucessivos pareados. Os dois modos preservam a ordem temporal e uso único de cada fonte.
5. Baixista exige `High[p2] > High[p1]` e `Fonte[c2] < Fonte[c1]`. Altista, se habilitada, exige `Low[p2] < Low[p1]` e `Fonte[c2] > Fonte[c1]`. Iguais são rejeitados. Registrar a origem da fonte associada na barra de publicação, com ou sem evento. Topos, fundos e as três fontes são independentes. Sem referência prévia válida não há divergência.
6. Recuperar a memória do candle anterior a cada execução da barra. O sinal depende dos dados até `t-1`, e o horário de `t` identifica a publicação. Em ruptura do trecho entre `t-1` e `t`, descartar a comparação pendente. A publicação ocorre `N+T+1` barras depois da origem do segundo pivô de preço.

## Apresentação

- Modo 0: aplicar sobre os candles do ativo. Desenhar a linha finita entre os pivôs de preço e texto vermelho de baixa ou verde de alta no candle de publicação. Um rótulo individual identifica a fonte e os valores envolvidos, com duas casas decimais para CVD e RSI e quatro para BOP. Quando várias fontes sinalizam na mesma direção, um único rótulo lista todas e explicita os pares de valores. Desenhar somente uma linha para cada par de pivôs de preço idêntico.
- Modos 1, 2 e 3: aplicar em nova janela, plotar somente a fonte selecionada (CVD, RSI ou BOP) se habilitada, nos candles fechados válidos. Desenhar a linha entre os pivôs da fonte efetivamente associados e seu respectivo sinal. Permite a conferência com o indicador nativo nas mesmas configurações.
- A linha histórica liga as origens somente após a confirmação completa. O marcador na publicação indica quando o evento se tornou disponível. `MostrarLinhas(False)` preserva os marcadores e a série do painel selecionado.
- Capturar data e hora uma vez por barra em `dataBarra` e `horaBarra`. Recuperar as coordenadas das origens em variáveis escalares antes de `LineSegment`, evitando os acessos posicionais diretos a `Date` e `Time` sinalizados pelo compilador do Profit.
- `MostrarDiagnostico(True)` permite conferir histórico disponível, último valor fechado, incompatibilidade do gráfico, reinício ou indisponibilidade de cada fonte. No modo preço, também publica o último topo CVD avaliado, com hora de origem, preços e CVD comparados quando disponíveis e estado `SEM PIVO CVD`, `SEM REFERENCIA`, `SEM HH`, `CVD SEM LH` ou `DIV`.
- Omitir a série em configuração inválida, candle sem dados ou gráfico incompatível. O candle em formação fica sem plot. Os sinais independem do OHLC e da agressão da barra corrente.

## Referências e validação

- [Manual NTSL — AccAgressSaldo](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=215).
- [Cumulative Delta — Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/360048688752-Cumulative-Delta).
- [IFR (RSI) — Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/360040975932-IFR-%C3%8Dndice-de-For%C3%A7a-Relativa) e [Balança de Poder — Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/11642427517595-Balan%C3%A7a-de-Poder). Conferir inicialização efetiva dos indicadores nativos, candle sem amplitude e tipo adicional de média, se disponível na versão homologada.
- [Notas da Nelogica sobre LineSegment](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias).
- O Context7 foi consultado para NTSL e Profit Pro, sem biblioteca correspondente. A referência de sintaxe é o manual oficial. `LineSegment` foi introduzida na versão Beta 5.5.4.187 e depende de conferência na build do operador.
