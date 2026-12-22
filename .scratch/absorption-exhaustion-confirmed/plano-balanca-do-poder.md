# Evolução do Absorption & Exhaustion Confirmed — Balança do Poder e Weis Wave

Ampliar o indicador do Profit Pro para reconhecer hipóteses de absorção (ABS) e exaustão (EXH) provenientes da Balança do Poder nativa (BOP) e da Weis Wave (3), com opções para habilitar as fontes.

## Escopo solicitado

- Integrar a Balança do Poder nativa ao [indicador independente](../../src/indicadores/absorption-exhaustion-confirmed.ntsl).
- Permitir ao operador habilitar a detecção de ABS e EXH pela BOP.
- Integrar também a Weis Wave na configuração solicitada de 3.
- Aproveitar as regras de confirmação pela reação posterior do preço, conforme o [PRD](prd.md) e a [especificação](spec.md) atuais.

## Comportamento atual e referência técnica

O indicador usa agressões executadas de compra e venda, delta normalizado, mediana histórica de magnitude e ATR anterior. Os quatro candidatos ABS/EXH × lado são acompanhados até confirmação, cancelamento ou expiração. A publicação ocorre após o fechamento do candle de reação.

O Manual NTSL documenta `BalanceOfPower(Media, Tipo)` em todas as versões do Profit. A BOP usa a relação entre o corpo e a amplitude do candle, suavizada por uma média, com escala de −1 a +1. O padrão documentado é média aritmética de 14 períodos. Ela mede pressão direcional pelo preço. Os sinais originados na BOP representarão hipóteses de ABS/EXH baseadas em OHLC, identificadas pela fonte. [Manual NTSL, §19.26](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=241) · [Balança de Poder nativa](https://ajuda.nelogica.com.br/hc/pt-br/articles/11642427517595-Balan%C3%A7a-de-Poder)

O [CVD Divergence](../cvd-divergence/plano-rsi-balanca-do-poder.md) já estabelece a convenção local `HabilitarBalancaPoder(False)`, `PeriodoBOP(14)` e `TipoMediaBOP(0)`. O aquecimento da média, a inicialização nativa e os candles sem amplitude exigem homologação no Profit.

## Fontes independentes (decisão confirmada)

As três fontes (agressão, BOP e Weis Wave) podem identificar ABS e EXH independentemente. O operador pode habilitar qualquer combinação, incluindo uma única fonte, todas ou nenhuma. Cada fonte possui candidatos próprios por tipo e lado, com confirmação posterior pela reação do preço. Os dados e a configuração de cada fonte são avaliados separadamente, compartilhando somente as referências de preço e a lógica da reação. A origem do sinal será explícita na apresentação.

Controles independentes `HabilitarAgressao`, `HabilitarBalancaPoder` e `HabilitarWeisWave`. Os valores iniciais propostos são `True`, `False` e `False`, respectivamente. `PeriodoBOP(14)` e `TipoMediaBOP(0)` seguem o padrão nativo. `PeriodoWeisWave(3)` corresponde à configuração solicitada. Candidatos de qualquer fonte podem coexistir no mesmo candle, inclusive com o mesmo tipo e direção. A arquitetura prevê até doze candidatos ativos (três fontes × dois tipos × dois lados).

## BOP — critérios e limites iniciais

Considerar a BOP de candles fechados do gráfico, o ATR anterior e os extremos locais já calculados pelo indicador. Todos os limites são configurações iniciais para homologação no WIN e poderão ser ajustados pelo operador.

| Parâmetro | Valor inicial aprovado | Unidade |
| --- | ---: | --- |
| `PeriodoBOP` | 14 | Candles |
| `TipoMediaBOP` | 0 | Tipo nativo de média (0–3) |
| `ForcaMinBOP` | 0,25 | Magnitude BOP |
| `AvancoMaxAbsBOPATR` | 0,25 | ATR anterior |
| `ForcaMaxExhBOP` | 0,15 | Magnitude BOP |
| `FracaoExaustaoBOPMax` | 0,70 | Fração |

Os nomes das entradas são propostas de implementação. Todos os parâmetros BOP são ajustáveis. O corpo máximo, a janela de extremos, o deslocamento e o prazo da reação aproveitam os parâmetros compartilhados existentes. A validade da BOP considera configuração, histórico mínimo, OHLC e escala nativa; a fonte funciona sem referência de agressão.

| Evento | Proposta de formação do candidato | Exemplo baixista |
| --- | --- | --- |
| ABS | Força BOP na direção do teste, magnitude de pelo menos 0,25 e avanço do fechamento naquela direção de no máximo 0,25 ATR. Módulo do corpo limitado pelo `MaxDeslocAbsATR` existente. Pode ocorrer em qualquer candle elegível. | BOP +0,35, avanço de +0,10 ATR. A reação posterior para baixo deve romper a mínima do candidato. |
| EXH | Novo extremo local de pelo menos um tick, BOP anterior forte (magnitude de pelo menos 0,25) no lado do teste e BOP atual ainda no mesmo lado ou neutra, com magnitude de até 70% da anterior e de até 0,15. Selecionar o candle do extremo anterior pela regra existente. | Máxima mais alta com BOP passando de +0,35 no extremo anterior para +0,12. Confirmar a reação para baixo. |

Espelhar os critérios para uma reação compradora. A reação posterior, o cancelamento, a expiração e a publicação seguem as mesmas regras causais da fonte de agressão. Os parâmetros de força e avanço da ABS e os de enfraquecimento da EXH terão nomes e unidades próprios da BOP.

## Weis Wave (3)

O Manual NTSL documenta `NelogicaWeisWave(Periodo: Integer): Float`, disponível em todas as versões. O exemplo do manual usa `NelogicaWeisWave(3)`, em que 3 é o período de cálculo. O indicador acumula o saldo de agressão de cada pernada do preço. A cor do histograma indica a direção da pernada. A função expõe um único valor numérico. A unidade do retorno e a forma de recuperar a direção da onda ainda precisam de homologação. [Manual NTSL, §19.86](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=325) · [Weis Wave nativa](https://ajuda.nelogica.com.br/hc/pt-br/articles/360061427751-Weis-Wave)

A terceira fonte independente terá `HabilitarWeisWave` e `PeriodoWeisWave(3)`. A ABS pela Weis Wave deverá procurar esforço elevado da onda acompanhado de avanço reduzido do preço. A EXH deverá comparar ondas de mesmo lado em novos extremos do preço e procurar enfraquecimento do esforço acumulado. As comparações devem considerar a extensão e a maturidade das ondas. O lado da pernada e o sinal do saldo acumulado precisam ser identificados separadamente. Ambas deverão passar pela confirmação posterior da reação do preço. Os critérios numéricos dependem da interpretação e validação da série nativa.

Há um relato na comunidade oficial de aviso do compilador sobre alterações de `NelogicaWeisWave` em candles passados. Antes de desenvolver os critérios definitivos, verificar no Profit o aviso, as mudanças de onda e a estabilidade dos valores registrados em candles fechados durante Replay e recarga. Caso haja revisão retroativa, avaliar a detecção após confirmação da onda com dados disponíveis no momento da publicação. A premissa de causalidade do indicador exige essa validação da fonte. [Relato na comunidade Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/42377596390171)

### Momento do sinal (decisão confirmada)

Usar ondas comprovadamente confirmadas. A origem do padrão é o candle do extremo da onda, e a reação do preço deve ocorrer depois da origem, dentro do prazo configurado. A publicação ocorre somente quando o operador já consegue observar a onda confirmada e a reação. Quando a reação preceder a confirmação da onda, o marcador aparece no momento da publicação, sem alteração retroativa do gráfico. O painel registra os momentos da origem, da confirmação da onda, da reação e da publicação separadamente.

Exemplo hipotético em 1 minuto: extremo da onda às 10h05, reação de preço às 10h06 e confirmação da onda às 10h08. A primeira publicação possível é após o fechamento da barra de 10h08. A validade no histórico e Replay depende de a onda nativa estar estável nesse momento.

### Proposta de medidas e calibração da Weis Wave

Uma vez identificados os limites, a direção e os valores estáveis da onda nativa, usar o saldo a favor da pernada e a duração em candles completos. Estimar a força por candle para comparar ondas de comprimentos diferentes. A referência proposta é a mediana das últimas dez ondas concluídas e válidas do mesmo lado, com no mínimo cinco observações já disponíveis antes da onda em análise. Ondas incompletas ou atravessando lacunas não integram a referência. Esses números são valores iniciais ajustáveis para a calibração.

- **WW ABS.** Esforço por candle de pelo menos 1,5 vez a mediana de referência e avanço médio de até 0,25 ATR por candle na direção da onda.
- **WW EXH.** Ultrapassar o extremo da onda concluída anterior do mesmo lado em pelo menos um tick, com força anterior de pelo menos 1,5 vez sua referência e esforço atual por candle de até 70% do anterior, além de intensidade atual de até 1,0 vez a mediana. O saldo total da onda também deve diminuir, para capturar a perda de esforço acumulado observada no histograma.

Os critérios quantitativos acima orientam a implementação causal interna posteriormente autorizada. A [especificação](spec.md) define o cálculo, os parâmetros, o comportamento em caso de saldo contrário ou zero, as referências entre sessões e a confirmação após o prazo da reação. As diferenças da série nativa são verificadas na homologação visual.

## Apresentação proposta

- Preservar os rótulos atuais quando somente a fonte agressão estiver habilitada. Quando houver outras fontes, identificar `DELTA`, `BOP` e `WW` junto ao padrão.
- Exibir um marcador por lado e candle de publicação, agrupando os tipos e as fontes participantes. Verde abaixo do candle para reação de compra e vermelho acima para reação de venda.
- Exemplo: `ABS V [DELTA+BOP]` ou `ABS[DELTA] + EXH[WW] C`. Os registros individuais mantêm fonte, tipo, lado, origem, confirmação, publicação e métricas aplicáveis.
- O painel identifica fontes habilitadas, candidatos ativos, cinco últimos eventos terminados e diagnóstico próprio de cada fonte, sem converter BOP ou WW em métricas de delta. Os campos indisponíveis usam `NA`.
- Manter o alarme opcional desligado inicialmente. Quando habilitado, notificações coincidentes do mesmo tipo e lado no mesmo candle são agrupadas, enquanto ABS e EXH continuam sendo eventos distintos. O desenho e a telemetria continuam independentes do alarme.

## Plano de implementação proposto

1. Consolidar o PRD, a especificação e as tarefas locais com os requisitos aprovados. Definir casos sintéticos antes de alterar o indicador.
2. Preparar uma sonda de diagnóstico NTSL para `NelogicaWeisWave(3)` como referência comparativa e aproveitar a comparação de BOP nativa prevista no CVD Divergence. A leitura interna aprovada estabelece suas próprias ondas finalizadas e causais.
3. Evoluir o motor de candidatos do indicador para fontes independentes preservando a reação causal, o ATR congelado, prazos, cancelamento e expiração. Implementar o delta e a BOP no motor e validar localmente que o modo padrão mantém os resultados históricos.
4. Consolidar a especificação da Weis Wave causal interna, integrar WW ABS e WW EXH com medidas da onda confirmada e exercitar a publicação quando a reação e a confirmação de onda ocorrerem em momentos distintos.
5. Evoluir marcadores, painel e alertas com identificação da origem. Exercitar combinações de fontes e coincidências. Executar a regressão e o script de verificação do indicador, registrando SHA-256.
6. Homologar a revisão no Profit com o WIN de vencimento fixo, em gráficos de 1 e 5 minutos. Registrar versão, parâmetros, comparação com nativos, resultados e evidência do Replay. A validação exige compilação e conferência na plataforma pelo operador.

## Plano aprovado

O operador aprovou o plano completo e autorizou o início da implementação, incluindo os controles, a apresentação e o agrupamento de alertas. Depois do teste inicial no Profit, autorizou a implementação causal interna da Weis Wave. Os limites iniciais constam da especificação e são ajustáveis.

## Andamento da implementação

- [Tarefa 07](tasks/07-integrar-bop.md): a BOP, os controles de origem e a apresentação para delta/BOP foram implementados. Os 14 grupos de regressão local passaram, após ajustar a publicação de marcadores conforme a evidência visual do operador no Profit. A recompilação e a conferência visual dessa revisão permanecem pendentes.
- [Tarefa 06](tasks/06-sonda-weis-wave.md): a sonda NTSL está disponível para comparação opcional com a versão nativa no Profit.
- [Tarefa 08](tasks/08-integrar-weis-wave.md): a fonte WW causal interna foi implementada após a autorização do operador. Os 20 grupos de regressão local passaram. A homologação da revisão atual no Profit está pendente.

## Alteração aprovada na Weis Wave

O operador autorizou explicitamente uma implementação causal própria da Weis Wave com período inicial 3 e parâmetros ajustáveis, baseada em ondas confirmadas de preço e saldo acumulado de agressão. A estratégia de leitura nativa deixa de ser pré-requisito para os sinais WW. A comparação com o indicador nativo permanece como uma referência de homologação, sem garantia de identidade matemática.

A onda interna usa um extremo de referência e exige `PeriodoWeisWave` rompimentos consecutivos da extremidade oposta desse candle para confirmar a virada. Uma nova máxima ou mínima na direção da onda substitui a referência. A primeira onda de cada segmento válido é incompleta e serve para estabelecer o início da próxima. A onda concluída usa candles após o extremo anterior até o extremo atual, inclusive. A soma do saldo e a duração são congeladas quando o extremo fica confirmado, e a reação continua a respeitar o prazo medido a partir do candle desse extremo. O marcador é publicado na primeira barra fechada em que ambas as evidências estão disponíveis.

## Verificação prevista

- Com somente a agressão habilitada, reproduzir os resultados e os parâmetros atuais. Verificar as oito combinações das três fontes desde todas desligadas até todas habilitadas.
- A BOP nativa coincide com a série da interface do Profit para o mesmo ativo, período e configuração.
- A Weis Wave interna na configuração 3 repete sinais e mudanças de onda em histórico, recarga e Replay. A série da interface nativa permanece uma referência para comparação e registro de diferenças.
- Casos espelhados, limiares, ausência de dados, sinais simultâneos e reação confirmada serão exercitados localmente e no Profit, em histórico e Replay.
