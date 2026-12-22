# Especificação — Absorption & Exhaustion Confirmed

## Interface

Estratégia de Indicadores sobre o gráfico de preço. Gráfico temporal de 1 ou 5 minutos. `AgressionVolBuy` e `AgressionVolSell` são as fontes da agressão. Homologar módulo, unidade e histórico no Profit, comparando o mesmo contrato e candle com o Footprint em quantidade.

| Entrada | Padrão | Regra |
| --- | ---: | --- |
| `MinDeltaPct` | 20,0 | 0 a 100 |
| `IntensidadeForte` | 1,5 | Positiva |
| `EficienciaBaixa` | 0,25 | Não negativa |
| `MaxDeslocAbsATR` | 0,5 | Não negativa |
| `JanelaExtremos` | 5 | Inteiro positivo |
| `FracaoExaustaoMax` | 0,70 | Maior que 0 e menor ou igual a 1 |
| `IntensidadeExaustaoMax` | 1,0 | Positiva |
| `ReacaoMinATR` | 0,35 | Positiva |
| `PrazoReacao` | 3 | Inteiro positivo |

`MostrarPainel(True)`, `MostrarCandidatos(False)`, `MostrarCancelados(False)`, `MostrarExpirados(False)`, `AlertasConfirmacao(False)`, `TamanhoFonteMarcador(8)`, `TamanhoFontePainel(10)`, `RecuoPainelBarras(64)`, `ModoDesenhoPainel(0)`, `CorTextoPainel(clWhite)` e `CorCabecalhoPainel(clAqua)` controlam apresentação e alarme. Fontes limitadas a 8–18 e recuo a 1–512. O modo 0 usa `LineSegment` e o modo 1 usa `HorizontalLineCustom` como alternativa de compatibilidade. Os controles visuais não afetam os cálculos.

## Referências e dados

- Validar data/hora, intervalo de 1 ou 5 minutos, OHLC positivo e coerente, agressões não negativas com soma positiva. Delta zero é neutro. Usar `NA` para campos indisponíveis.
- `D = compra − venda`, `D_PCT = 100 × D / (compra + venda)`, `I = abs(D) / mediana`, `R = (C − O) / ATR anterior`, `E = sinal(D) × R / I`.
- Portar a mediana e o ATR causal de [Delta Efficiency](../delta-efficiency/spec.md). Mediana de |D| por sinal e faixa de 30 minutos, dez pregões observados anteriores, mínimo de vinte amostras e cinco datas por lado. Excluir o dia corrente. Manter as referências por data/faixa como séries. ATR Wilder(14) de TRs válidos, anterior ao candidato, excluindo gap noturno e reiniciando após OHLC inválido ou lacuna intradiária.
- Contexto baseado na máxima e mínima das `JanelaExtremos` barras anteriores e contíguas do mesmo pregão. Com OHLC válido, rotular `ALTO` se máxima atual toca ou supera a máxima anterior, `BAIXO` se mínima toca ou supera a mínima para baixo, `AMBOS` se ambos, `INTERIOR` se nenhum. Sem janela válida, `NA`.

## Candidatos e estados

- ABS: `|D_PCT| ≥ MinDeltaPct`, `I ≥ IntensidadeForte`, `E ≤ EficienciaBaixa`, `abs(R) ≤ MaxDeslocAbsATR`. Contexto local não é requisito.
- EXH: válido e com delta não neutro, exige janela válida e novo extremo na direção de D, pelo menos um `MinPriceIncrement`. Selecionar a barra da máxima anterior (compra) ou mínima anterior (venda), com empate pela mais recente. Ela precisa ter D do mesmo lado, intensidade forte e módulo do Delta% mínimo, calculados com a referência própria. Exigir `abs(D atual) / abs(D teste) ≤ FracaoExaustaoMax` e `I atual ≤ IntensidadeExaustaoMax`. Contexto e fração ficam congelados no candidato.
- Quatro combinações fixas ABS/EXH × compra/venda. Cada combinação conserva o primeiro candidato fechado até terminal e contabiliza novas oportunidades ignoradas no pregão. Avaliar candidatos existentes antes de aceitar novos no candle. Um candidato guarda seu carimbo, extremos, fechamento, métricas e ATR anterior através das séries causais.
- Nos candles fechados posteriores, cancelar por data diferente, lacuna intradiária ou OHLC/data/hora inválidos. Uma reação só depende do preço válido e contínuo após a formação do candidato. Agressão ausente no candle posterior bloqueia candidatos novos e é diagnosticada.
- Para agressão compradora, confirmar se `C < mínima do candidato` e `(C candidato − C) ≥ ReacaoMinATR × ATR candidato`; para vendedora, espelhar. Se não confirmou, cancelar se fecha estritamente além do extremo na direção agressora. Se ainda ativo no `PrazoReacao`-ésimo candle posterior, expirar. A confirmação e o cancelamento são avaliados antes da expiração. A igualdade de preço com extremos não resolve.

## Publicação e apresentação

- Calcular estado por candle a partir do anterior, inclusive no recálculo. Publicar somente candle fechado. Histórico e Replay desenham no candle da reação quando o fechamento estiver observável. O box da última barra lê somente as séries de candles anteriores.
- `ABS C`, `EXH C` (reação compradora, verde RGB(49,214,92), abaixo do preço), `ABS V`, `EXH V` (reação vendedora, vermelho RGB(240,82,82), acima). Agrupar `ABS+EXH` quando os dois tipos confirmarem no mesmo lado/candle. Os eventos preservam identidade individual. Estados intermediários opcionais, rotulados textualmente.
- Box `ABS_EXH_CONFIRMED_V1`, ativo, período, carimbo da publicação e diagnóstico. Quatro linhas de combinações ativas e cinco linhas dos eventos terminados mais recentes, incluindo carimbos candidato/fim/publicação, lado agressor e reação, estado, métricas, extremos/preços, contexto e motivo. Ordenar por término decrescente, empate por ordem ABS compra, ABS venda, EXH compra, EXH venda. Campos `NA` quando indisponíveis. Carimbos `YYYYMMDDTHHMM` pela abertura das barras. Exibir compra/venda, mediana, ATR, amostras, datas, delta, Delta%, intensidade, eficiência, fração EXH e candidatos do último candle fechado no diagnóstico. Posição e contraste precisam ser homologados no Profit.
- Alarme independente do desenho, desligado por padrão. Suprimir durante carga inicial e primeira avaliação da última barra. Publicar no máximo uma chamada por confirmação elegível ao surgir a sucessora, inclusive duas chamadas para ABS e EXH simultâneos. Confirmar estratégia de alarme se necessária.

## Casos sintéticos iniciais

Referência 5.000 contratos e ATR 100. ABS de venda com D −10.000, O 100.020, C 100.000, H 100.035, L 99.990, D% −33,33, I 2 e E 0,10. Fechamento seguinte 100.040 confirma reação compradora. Espelhar para compra. EXH de compra com teste anterior H 100.100, D +10.000, I 2 e D% elegível, candidato H 100.105, L 100.060, C 100.090, D +4.000, fração 0,40, I 0,80. Reação em 100.050 confirma venda. Espelhar para venda.

Exercitar também limites, histórico insuficiente, timestamps, empate de extremo, pressão neutra, cancelamento, expiração, candidatos simultâneos, reprocessamento, recarga, Replay e ocultação de box. Os testes observam marcadores, textos e alertas do indicador através do interpretador NTSL local. Não substituem a compilação e a renderização no Profit.

## Evolução das fontes — BOP e Weis Wave

`HabilitarAgressao(True)`, `HabilitarBalancaPoder(False)` e `HabilitarWeisWave(False)` controlam cada fonte. Configuração de reação, OHLC, ATR e janela local são compartilhados. Cada fonte tem seus critérios e estados próprios. O modo padrão preserva os marcadores, os textos e os alertas existentes.

### BOP

| Entrada | Padrão | Domínio |
| --- | ---: | --- |
| `PeriodoBOP` | 14 | Inteiro positivo |
| `TipoMediaBOP` | 0 | Inteiro de 0 a 3 |
| `ForcaMinBOP` | 0,25 | Maior que 0 e até 1 |
| `AvancoMaxAbsBOPATR` | 0,25 | Não negativo |
| `ForcaMaxExhBOP` | 0,15 | De 0 a 1 |
| `FracaoExaustaoBOPMax` | 0,70 | Maior que 0 e até 1 |

Ler `BalanceOfPower(PeriodoBOP, TipoMediaBOP)` com série contínua e parâmetros válidos. Exigir aquecimento com `PeriodoBOP` candles de amplitude positiva, escala de −1 a +1, horário e OHLC válidos. A média nativa e o tratamento de candle sem amplitude serão conferidos no Profit. Uma BOP nula é neutra e pode caracterizar perda total de força na EXH. A referência de delta não é requisito.

ABS requer `abs(BOP) >= ForcaMinBOP`, `sinal(BOP) × deslocamento <= AvancoMaxAbsBOPATR` e `abs(deslocamento) <= MaxDeslocAbsATR`. EXH seleciona a barra do extremo anterior na janela compartilhada, exige novo extremo em pelo menos um tick e BOP forte no lado da extensão naquela barra. A BOP atual deve estar no mesmo lado ou zero, `abs(BOP atual) <= ForcaMaxExhBOP` e `abs(BOP atual) / abs(BOP anterior) <= FracaoExaustaoBOPMax`. Espelhar os lados; com BOP zero é possível avaliar ambos os extremos independentemente.

Confirmar, cancelar, expirar, publicar e congelar ATR da mesma forma que a fonte de agressão. A ocorrência de dados de agressão inválidos não cancela um candidato BOP. A disponibilidade de fonte é avaliada separadamente durante a formação de candidatos, e a reação usa somente preço válido e contínuo.

### Weis Wave

A implementação causal interna aprovada usa `PeriodoWeisWave(3)` como quantidade de rompimentos consecutivos da extremidade oposta do candle de referência. Uma nova máxima durante uma onda de alta ou mínima durante uma onda de baixa substitui a referência e reinicia a contagem. Empates do extremo preservam a referência inicial. Na virada, congela-se o extremo da onda; a próxima onda inicia nesse ponto e incorpora as barras já observadas após ele. A contagem da próxima virada inicia após a observação da confirmação anterior. A primeira onda de cada segmento contínuo válido de preço e agressão é incompleta e estabelece a âncora inicial. Resetar a formação das ondas na mudança de sessão, lacuna ou fluxo inválido. As ondas concluídas anteriores continuam disponíveis como referências.

| Parâmetro | Padrão | Domínio |
| --- | ---: | --- |
| `PeriodoWeisWave` | 3 | Inteiro positivo |
| `JanelaOndasWW` | 10 | Inteiro de 1 a 100 |
| `MinOndasRefWW` | 5 | Inteiro de 1 até `JanelaOndasWW` |
| `IntensidadeForteWW` | 1,5 | Positivo |
| `AvancoMaxAbsWWATR` | 0,25 | ATR por candle, não negativo |
| `FracaoExaustaoWWMax` | 0,70 | Maior que 0 e até 1 |
| `IntensidadeExaustaoWWMax` | 1,0 | Não negativo |

A onda acumula o saldo `compra − venda` dos candles após o extremo anterior até o extremo que encerra a onda, inclusive. Para lado `s`, força `F = s × saldo / duração`. A mediana causal considera até `JanelaOndasWW` ondas concluídas anteriores do mesmo lado com força positiva dentro do histórico de busca, mínimo `MinOndasRefWW`. A intensidade é `F/mediana`. O avanço médio é a diferença entre o extremo atual e o extremo anterior na direção da onda, dividida pelo ATR anterior ao extremo atual e pela duração. Para WW ABS, exigir força positiva, intensidade mínima e avanço médio no limite configurado. Para WW EXH, exigir novo extremo de pelo menos um tick contra a onda concluída anterior do mesmo lado, força anterior positiva e forte, força atual não negativa, fração e intensidade atuais nos limites, e redução do saldo a favor da onda. As fontes de agressão e WW possuem controles independentes, usando as mesmas entradas de agressão executada quando necessárias.

A origem do candidato WW é o extremo da onda, com ATR anterior congelado. A primeira reação válida ou motivo terminal é avaliado nos candles posteriores dentro de `PrazoReacao`, inclusive se já observados quando a onda é confirmada. Publicar no candle que torna a onda confirmada e a reação observáveis, sem desenhar no passado. Se a reação ainda não ocorreu, manter o candidato ativo. Caso o slot tenha sido ocupado no início do candle de confirmação da onda seguinte, preservar o primeiro candidato e contabilizar a nova hipótese ignorada. Cada registro WW identifica extremo, confirmação da onda, reação, publicação, saldo, duração, força, intensidade, referência e avanço. Os marcadores usam `WW` como fonte. A [sonda nativa](sonda-weis-wave.ntsl) permanece disponível para comparação, sem dependência funcional.

### Casos adicionais e saídas

- BOP +0,35, avanço +0,10 ATR e fechamento posterior abaixo da mínima com deslocamento de pelo menos 0,35 ATR confirma `BOP ABS V`. Espelhar para compra. BOP anterior +0,35 em topo, nova máxima com +0,12 e fechamento posterior abaixo da mínima confirma `BOP EXH V`. Espelhar e exercitar zero, limite inclusivo, referência insuficiente, configuração inválida e ausência de delta.
- Candidatos de duas fontes podem ocupar a mesma combinação. No modo múltiplas fontes, agrupar no gráfico e manter registros e métricas por origem; os campos de delta são `NA` para BOP e WW. Alarme único por combinação de tipo, lado e publicação, ainda que mais fontes coincidam. Exercitar as oito combinações de controles quando WW estiver implementada.
- A regressão local usa as interfaces de entrada nativa e os efeitos observáveis de desenho, telemetria e alerta. A comparação nativa, o comportamento de atualização retroativa e o Replay real exigem homologação no Profit.

[PRD](prd.md) · [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf) · [Footprint](https://ajuda.nelogica.com.br/hc/pt-br/articles/360061300911-Plugin-Tape-Reading-Gr%C3%A1fico-Tape-Reading-Footprint) · [Replay](https://ajuda.nelogica.com.br/hc/pt-br/articles/360043469772-Replay-de-Mercado)
