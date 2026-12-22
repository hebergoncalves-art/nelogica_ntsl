# Rastro ponderado do Ibovespa no WINFUT

Investigar um rastro da carteira de ações do Ibovespa durante o pregão. O objetivo principal confirmado pelo operador é identificar indícios de rompimento de topos ou fundos do WINFUT antes de o próprio mini-índice confirmar o rompimento. Também deseja acompanhar a variação ponderada do índice à vista.

## Revisão técnica — 22/12/2026

O rastro mede a amplitude estrutural ponderada do mercado à vista. Seu cálculo usa OHLC de cada componente e peso oficial da sessão. A interpretação dos avisos pode ser combinada com ICT/SMC, Footprint, agressão, Volume Profile e leitura macroeconômica no layout do operador. Esses estudos complementares ficam fora do cálculo inicial, para permitir medir o efeito específico do rastro.

**Restrição de arquitetura.** A B3 anunciou 76 papéis na carteira definitiva de 08/09 a 31/12/2026. O Manual NTSL, seção 4.4, documenta um máximo de 30 ativos por estratégia. Assim, a carteira integral excede a capacidade de uma única estratégia. A arquitetura proposta passa a depender de uma prova de agregação entre estratégias ou de uma integração externa autorizada. O universo de ativos e as regras de operação já confirmados continuam sendo os critérios de aceite. [B3 — carteira definitiva](https://www.b3.com.br/pt_br/noticias/ibovespa-8AA8D0CDA023AA8301A08263E30959C0.htm) · [Manual NTSL, seção 4.4](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=20).

## Séries disponíveis no Profit

- `IBOV` é o índice oficial da B3. Seu valor reflete a carteira teórica ponderada das ações e units que integram o índice. Os pesos dependem do valor de mercado do free float, com limites por companhia e negociabilidade nas reavaliações; a carteira é rebalanceada quadrimestralmente. O índice é de retorno total. [B3 — Ibovespa e metodologia](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-amplos/ibovespa-b3.htm).
- `IBOVRT` é a estimativa em tempo real do Ibovespa calculada pela Nelogica. O IBOV oficial tem atualizações a cada 30 segundos. [Nelogica — diferença entre IBOV e IBOVRT](https://ajuda.nelogica.com.br/hc/pt-br/articles/41687605186843-Diferen%C3%A7a-entre-IBOV-e-IBOVRT).
- A linha ciano do indicador atual é a combinação simples dos retornos de VALE3, IFNC e PETR4 quando `MediaSimples=True`. Essa cesta é parcial e não replica a ponderação oficial de toda a carteira. [Especificação atual](spec.md).
- A Linha de Avanço e Declínio nativa do Profit (LAD) mede a diferença acumulada entre a quantidade de ações em alta e em baixa, sem fazer a comparação de rompimentos estruturais ponderados. [Nelogica — LAD](https://ajuda.nelogica.com.br/hc/pt-br/articles/360050432651-Linha-de-Avan%C3%A7o-e-Decl%C3%ADnio).
- Estudos de alta frequência dos mercados brasileiros mostram que a relação de antecipação depende das séries e do período estudado. A hipótese de liderança do rastro proposto sobre o WIN deve ser medida com dados atuais e sem uso de informação futura. [Estudo da relação à vista/futuro do Ibovespa (2013)](https://www.accessecon.com/Pubs/EB/2013/Volume33/EB-13-V33-I3-P167.pdf).

## Proposta inicial em discussão

Utilizar `IBOVRT` como uma linha independente, quando a série estiver disponível via NTSL e no histórico do Profit. Sua variação percentual em relação à abertura da própria sessão (ou ao fechamento anterior, conforme a configuração) permite representar a carteira na mesma escala das linhas atuais. O `IBOV` oficial é uma alternativa técnica quando o dado sintético estiver indisponível. A série necessita validação do ticker, feed, referência e sincronização histórica antes de habilitar divergências.

Exemplo hipotético: se o WIN fizer topos mais altos e o retorno do IBOVRT formar topos mais baixos, o detector de divergências regulares poderá identificar uma falta de confirmação do mercado à vista.

## Abordagens para antecipar rompimentos

**Rompimento intermercados do IBOVRT.** Associar topos e fundos estruturais confirmados do WIN e do IBOVRT. Quando o fechamento do IBOVRT superar o topo associado (ou perder o fundo associado) antes de o WIN romper o seu próprio nível correspondente, marcar a antecipação no momento em que a condição for conhecida. A direção da liderança pode se inverter ao longo do dia.

**Participação ponderada em rompimentos da carteira (decisão confirmada).** O operador aprovou o rastro baseado no peso dos componentes do Ibovespa que romperam seus próprios topos ou fundos, como hipótese de antecipação do WIN. Para cada ação ou unit da carteira oficial, verificar se rompeu o próprio topo ou fundo estrutural confirmado em uma janela de candles recentes. Somar os pesos dos componentes que romperam para cima (`A_alta`) e para baixo (`A_baixa`), considerando o último rompimento de cada componente na janela. O saldo `A_alta − A_baixa`, em pontos percentuais, é a linha de participação estrutural da carteira. Por exemplo, se 58% do peso da carteira rompeu topos recentemente e 12% rompeu fundos, a linha marca +46 pontos percentuais. Usar os pesos da carteira oficial na sessão, com histórico da composição para Replay e tratamento explícito de dados indisponíveis.

Exemplo hipotético de uma antecipação altista: o WIN ainda está em 167.950 e tem um topo confirmado em 168.000. Uma parte relevante da carteira já rompeu seus topos. A condição observada gera um sinal de possível rompimento. O WIN poderá confirmar ao fechar acima de 168.000, e o sinal será avaliado pelo resultado e pelo tempo de antecedência.

A primeira abordagem usa uma única série externa e fornece contexto intermercados. A segunda, já escolhida para os avisos, mede a distribuição da força estrutural entre os componentes e exige dados por ativo e a carteira vigente. A antecedência deve ser medida a partir da disponibilidade efetiva do evento, em minutos fechados. Eventos de ações e WIN no mesmo candle têm precedência intrabar indeterminada. A documentação do Replay de múltiplos ativos descreve o recurso do Ultra com até cinco ativos simultâneos. A avaliação da carteira integral, portanto, precisa distinguir OHLC histórico, processamento em pregão e Replay. [Replay de múltiplos ativos](https://ajuda.nelogica.com.br/hc/pt-br/articles/16520965444763-Replay-de-M%C3%BAltiplos-Ativos).

## Detecção dos rompimentos (decisão confirmada)

No gráfico de 1 minuto, identificar os últimos topos e fundos próprios de cada componente usando pivôs confirmados com três candles de cada lado, aproveitar a lógica de extremos da Correlação, incluindo platôs, e exigir fechamento estritamente além do nível. Um mesmo nível pode gerar um único rompimento. A contribuição permanece ativa por cinco candles fechados, considerando o rompimento mais recente de cada ativo. Se a janela expirar, o componente volta a neutro. A ponderação segue a carteira oficial da sessão, com verificação da disponibilidade dos ativos. O período do pivô e o tamanho da janela são configuráveis.

O operador confirmou os parâmetros iniciais e a utilização dos pesos oficiais de todos os componentes do Ibovespa, incluindo as diferentes classes de ações e units elegíveis.

| Exemplo hipotético | Peso da carteira | Contribuição |
| --- | ---: | ---: |
| Componentes que romperam os próprios topos nos últimos cinco candles | 58% | +58 |
| Componentes que romperam os próprios fundos | 12% | −12 |
| Componentes sem rompimento recente | 30% | 0 |
| Saldo | 100% | +46 pontos percentuais |

**Viabilidade a conferir.** Estratégias com múltiplos ativos são suportadas, dentro do limite documentado de 30. A distribuição em blocos disjuntos exige demonstrar que suas saídas podem ser lidas e agregadas na licença do operador. A composição e os pesos virão da B3 para a data avaliada. [Estratégias de múltiplos ativos](https://ajuda.nelogica.com.br/hc/pt-br/articles/9615600354587-Estrat%C3%A9gias-de-M%C3%BAltiplos-Ativos) · [B3 — carteira teórica do IBOV](https://sistemaswebb3-listados.b3.com.br/indexPage/theorical/IBOV?language=pt-br).

## Aviso de possível rompimento no WIN (decisão confirmada)

Usar os últimos topos e fundos confirmados do próprio WIN. Emitir uma marcação altista quando o saldo de participação for pelo menos +30 pontos percentuais e o preço estiver próximo de um topo ainda não rompido. Emitir a condição simétrica de baixa com saldo de −30 ou inferior e proximidade de um fundo. O operador aprovou a proximidade inicial de até 0,5 ATR(14) do nível do WIN e o limiar simétrico de 30, ambos configuráveis para calibração e teste histórico. O sinal será publicado em candle fechado e o nível do WIN ficará congelado para a avaliação posterior; uma transição ao estado de aviso pode surgir porque o preço se aproximou do nível ou porque a participação da carteira aumentou.

Exemplo hipotético: topo do WIN em 168.000 pontos, ATR de 120 pontos e fechamento de 167.950. O preço está a 50 pontos do topo, dentro do limite de 60 pontos. Se o rastro marcar +46, publicar o aviso de possível rompimento de alta. O nível de 168.000 continua sendo a referência de confirmação.

## Validade e desfecho do aviso (decisão confirmada)

O operador aprovou `JanelaConfirmacao(10)`, os três estados (antecipação, rompimento confirmado e expirado) e uma marcação por topo ou fundo estrutural. Depois da publicação do aviso, acompanhar o nível do WIN congelado por até dez candles fechados. Confirmar se o WIN fechar estritamente acima do topo, ou abaixo do fundo no espelho de baixa, antes da expiração. Sem confirmação nesse horizonte, registrar o aviso como expirado. Separar os avisos interrompidos por sessão ou indisponibilidade de dados dos casos efetivamente observados. O painel mantém o rastro contínuo e publica as marcações de aviso e desfecho nos momentos em que se tornam conhecidos.

## Cobertura da carteira (decisão confirmada)

Usar a carteira integral e manter os pesos oficiais normalizados para 100 pontos percentuais. Dado ausente, inválido ou sem histórico suficiente tem contribuição desconhecida, e o peso correspondente não será redistribuído para os demais ativos. Apresentar a cobertura válida por peso no painel. O operador aprovou `CoberturaMinima(95)` configurável; abaixo desse valor, omitir cálculo e avisos. Para sinalizar, exigir que a direção ainda satisfaça o limiar de 30 considerando o pior caso dos pesos desconhecidos: saldo observado menos peso ausente para alta, e saldo observado mais peso ausente para baixa. Exemplo: cobertura de 95%, saldo observado +36, intervalo possível +31 a +41; permite o aviso altista próximo ao nível. Um saldo observado +32 com a mesma cobertura não permite aviso, pois o limite inferior seria +27. Com cobertura de 100%, os limites coincidem com o rastro.

## Contrato de cálculo proposto

As regras abaixo explicitam o comportamento necessário para transformar as decisões confirmadas em casos de teste. Os detalhes são propostas para aprovação junto com a arquitetura.

| Entrada | Padrão | Regra |
| --- | ---: | --- |
| `PeriodoPivo` | 3 | Inteiro positivo, entre 1 e 20 |
| `JanelaParticipacao` | 5 | Inteiro positivo em candles fechados |
| `LimiarParticipacao` | 30 | Pontos percentuais, maior que zero e até 100 |
| `ProximidadeATR` | 0,5 | Múltiplo não negativo do ATR(14) do WIN |
| `JanelaConfirmacao` | 10 | Inteiro positivo em candles fechados |
| `CoberturaMinima` | 95 | Percentual do peso oficial, maior que zero e até 100 |
| `InicioVista` / `FimVista` | 10h00 / 18h00 | Horários São Paulo, ajustáveis de acordo com a sessão e o histórico do ativo à vista |

- Cada pivô é identificado por ativo, direção, data e minuto de origem. Topos usam máximas, fundos usam mínimas. Num platô, a origem é o último candle do extremo igual. Exigir `PeriodoPivo` vizinhos estritamente inferiores à esquerda de todo o platô e à direita, ou superiores no caso de fundo. Um novo pivô substitui o último nível da mesma direção para novos rompimentos. Um nível já rompido por fechamento fica consumido, mesmo quando ainda não havia rastro suficiente para emitir aviso.
- No fechamento de `t`, o rompimento altista exige `Close(t) > topo` de um pivô já confirmado; o baixista exige `Close(t) < fundo`. Toque, pavio e fechamento igual ao nível mantêm o nível disponível. A participação vale em `t, t+1, ..., t+4` com janela cinco e expira em `t+5`. Um rompimento novo da direção contrária substitui imediatamente o anterior.
- Cada ativo tem estado e continuidade próprios. OHLC deve ser positivo e coerente (`Low ≤ Open, Close ≤ High`). A sessão e as lacunas do eixo principal reiniciam todos os estados. Uma falha de um componente reinicia o estado desse componente. Após a falha, exigir `2 × PeriodoPivo + 1` candles consecutivos válidos antes de classificá-lo novamente. Com histórico contínuo suficiente no trecho reiniciado e nenhum rompimento elegível, a contribuição é neutra. A cobertura inicial depende do aquecimento e da disponibilidade efetiva de cada ativo.
- Para o peso oficial `wᵢ` de cada componente, estado direcional `sᵢ ∈ {-1, 0, +1}` e validade `vᵢ`, calcular `A_alta = Σ(wᵢ | vᵢ e sᵢ = +1)`, `A_baixa = Σ(wᵢ | vᵢ e sᵢ = -1)` e `C = Σ(wᵢ | vᵢ)`. O rastro `R = A_alta − A_baixa` fica na escala −100 a +100 e o intervalo conservador é `[R − (100 − C), R + (100 − C)]`. Calcular com a precisão dos pesos e arredondar somente na exibição. A cobertura possui sua própria série mesmo quando o rastro estiver indisponível.
- Usar o ATR de Wilder (`AvgTrueRange(14, 2)`) a partir do último candle fechado e exigir pelo menos 14 candles válidos consecutivos do WIN para habilitar o aviso. O ATR deve ser positivo. Conferir identidade com o ATR nativo e comportamento após lacunas. A função tem suporte documentado em todas as versões. [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf).
- Para alta, a distância `topo − Close(t)` deve estar entre zero e `ProximidadeATR × ATR(t)`, e o limite inferior do rastro deve ser maior ou igual ao limiar. A baixa exige `Close(t) − fundo` no mesmo intervalo e o limite superior do rastro menor ou igual ao limiar negativo. Ambos exigem o nível ainda inteiro e cobertura mínima. A condição de confirmação do WIN é avaliada antes da emissão de qualquer novo aviso no candle `t`.

### Publicação e ciclo de vida

O padrão proposto segue a convenção de fechamento do indicador [Correlação](spec.md). Ao abrir a barra de um minuto sucessora, ler os dados fechados e disponíveis da barra anterior e decidir os eventos. Guardar separadamente o minuto de referência do candle, a barra de publicação e a origem do pivô. Para a mesma base de dados, uma reavaliação da mesma barra, recarga do gráfico ou cálculo histórico contínuo deve produzir os mesmos estados e marcações, sem gerar novo aviso para uma origem já usada. Uma correção posterior do feed pode mudar a reconstrução histórica. Preservar o registro original das publicações observadas em pregão para identificar essas diferenças.

| Exemplo | Comportamento esperado |
| --- | --- |
| 11h05 fecha próximo ao topo 168.000, cobertura 100% e rastro +46 | Aviso disponível na sucessora 11h06, congelando topo, direção, instante e nível |
| 11h06 fecha acima de 168.000 | Confirmação disponível em 11h07, antecedência observável de um candle fechado |
| 11h05 já fecha acima de 168.000, juntamente com o rastro elegível | O nível fica consumido, sem aviso de antecipação |
| O WIN fecha além do nível original exatamente em `t+10` | Confirmação válida, avaliada antes da expiração |
| O WIN permanece aquém do nível até o fechamento `t+10` | Expiração, publicada na sucessora |
| Outro pivô aparece enquanto o aviso está pendente | O nível original permanece congelado |
| A cobertura cai abaixo de 95% após um aviso válido, com o WIN ainda observável | Suspender novos avisos e o plot do rastro. Continuar a observar a confirmação do aviso já publicado |
| Há lacuna no WIN, fim da sessão comum ou interrupção que impede observar o desfecho | Classificar o aviso como interrompido e registrar o motivo |

Proposta de controle de eventos: uma ocorrência de aviso por origem do pivô e um aviso ativo por direção. Um pivô novo pode ser elegível depois de resolvido o aviso pendente, caso ainda esteja inteiro. Níveis e eventos de alta e baixa são independentes. O registro de interrupção é adicional às três marcações confirmadas pelo operador. Acompanhamento de um aviso termina ao confirmar, expirar ou perder a possibilidade de observar o WIN. Essa distinção evita confundir a disponibilidade da carteira para emitir o aviso com a disponibilidade do WIN para observar seu desfecho.

## Arquitetura proposta para aprovação

### Alternativas diante do limite NTSL

| Rota | Entrega | Dependência decisiva |
| --- | --- | --- |
| **A. Agregação nativa por blocos (recomendada testar primeiro)** | Indicador único de rastro em uma janela do Profit, alimentado por estratégias com subconjuntos disjuntos da carteira integral | Demonstrar chamada de estratégias próprias, leitura das saídas simultâneas e ausência de limite transitivo de 30 ativos na licença instalada |
| B. Cálculo externo da carteira completa | Motor e painel complementar ao Profit, com o mesmo contrato de saldo, cobertura e avisos | Fonte licenciada de OHLC de 1 minuto para todas as ações e WIN, registro temporal confiável e aprovação do ambiente adicional. Exibição do resultado dentro do Profit depende de integração homologada |

O Manual NTSL descreve reutilização de estratégias prontas e uso de estratégias como parâmetro de outra estratégia, mas não especifica limite transitivo de dependências nem leitura das saídas de indicadores multiativos de usuário nesse caso. O recurso de indicadores acessados por `Asset` tem requisito de Profit Ultra ou Automações Premium. A rota A é uma hipótese técnica a homologar no Profit Pro instalado. [Manual NTSL, reutilização de estratégias](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=34) · [Manual NTSL, indicadores como parâmetros](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=61) · [Manual NTSL, indicadores com Asset](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=17).

O fluxo proposto para a rota A é o seguinte. Os pesos pertencem à carteira global. Cada bloco entrega as somas em pontos percentuais dessa carteira.

```mermaid
flowchart TD
    B3[Carteira oficial da sessão] --> G[Gerador de composição]
    G --> B1[Bloco 1]
    G --> B2[Bloco 2]
    G --> B3B[Bloco 3 ou mais]
    B1 --> A[Agregação de alta, baixa e cobertura]
    B2 --> A
    B3B --> A
    A --> M[Motor de avisos e desfechos]
    WIN[WIN de 1 minuto: OHLC fechado] --> M
    M --> P[Painel Rastro Ibovespa]
    IB[IBOVRT ou IBOV] --> COR[Painel Correlação]
```

- Distribuir todos os tickers em blocos de até 29 componentes auxiliares, reservando uma vaga para o WIN enquanto se verifica como o compilador conta o ativo principal. Gerar os blocos a partir de um único motor de pivôs e participação, com declarações estáticas quando exigidas pela NTSL. O número de blocos acompanha o tamanho da carteira diária. No Profit Pro, testar `Asset(ticker, feedBovespa)` vinculado ao gráfico de um minuto. Parâmetros explícitos de período, offset e fator de `Asset` têm requisito de Ultra ou Automação 2.0 no manual.
- Cada bloco disponibiliza `A_alta`, `A_baixa` e `C`, mais a identificação verificável da referência temporal e da revisão da composição. Todas as contribuições já estão na unidade global. Uma entrega de +20 pontos percentuais e outra de +16, com cobertura total 95%, produz +36 de saldo observado, com intervalo +31 a +41 se não houve contribuição baixista. Os mesmos tickers e pesos aparecem uma única vez.
- O agregador somente combina saídas compatíveis com o mesmo minuto fechado, data, parâmetros e revisão. Um bloco ausente tem todo o seu peso conhecido como desconhecido, com publicação do saldo condicionada à cobertura. Revisões incompatíveis bloqueiam a operação até a atualização conjunta. Testar o comportamento e o custo de acesso às saídas, inclusive em reavaliações da barra.
- Pelo lado do Profit, `Asset.Date` foi rejeitado pelo compilador durante o desenvolvimento da Correlação. A validade de OHLC positivo isoladamente não comprova frescor ou identidade temporal da barra auxiliar. A prova precisa comparar cada série com seu gráfico individual e testar barras ausentes, ausência de negócios, feed atrasado, sessões e repetição de cotação. Se o ambiente não permitir distinguir dados efetivamente disponíveis do preenchimento de lacunas, registrar a limitação e bloquear a homologação desse modo de execução. [Especificação da Correlação](spec.md).
- Se a rota A falhar, validar viabilidade da rota B antes de expandir a implementação. O RTD/DDE documenta exportação de até 1.000 ativos, mas indicadores são exportados no período diário. Seria necessário comprovar aquisição completa de candles de um minuto, por dados históricos exportados ou por fonte de mercado autorizada, com timestamps e fechamento verificável. O RTD/DDE de indicadores diários é insuficiente para agregar os blocos de 1 minuto. [Nelogica — RTD/DDE](https://ajuda.nelogica.com.br/hc/pt-br/articles/360044293432-Como-configurar-RTD-DDE-no-Profit) · [Nelogica — exportação de histórico](https://ajuda.nelogica.com.br/hc/pt-br/articles/360044287672-Como-exportar-dados-historicos-de-ativos-para-o-Excel).

### Carteira oficial e dados reproduzíveis

- Obter a Carteira do Dia da B3 com todos os tickers, classes e participações de abertura. Os percentuais da carteira teórica variam com as cotações durante a vigência. Usar uma composição e pesos fixos conhecidos antes dos sinais da sessão. A data de referência explicitada pela fonte precisa coincidir com a sessão avaliada. O dia de publicação de um boletim, isoladamente, é insuficiente para demonstrar a data de referência dos pesos. [B3 — Carteira do Dia](https://sistemaswebb3-listados.b3.com.br/indexPage/day/IBOV?language=pt-br) · [B3 — exemplo de tabela com data de referência](https://arquivos.b3.com.br/bdi/download/bdi/2025-08-22/BDI_02_20250822.pdf#page=61).
- Arquivar o arquivo bruto original, data de referência, horário da captura, fonte, quantidade de componentes, tickers, quantidade teórica quando disponível, participações originais, precisão e SHA-256. Rejeitar duplicidades de ticker, pesos inválidos, universo divergente da composição oficial e soma incompatível com a precisão declarada. Normalizar apenas erro de arredondamento compatível com a tabela, para somar 100 pontos percentuais.
- Um manifesto diário validado alimenta o gerador de composição. Para a rota nativa, a primeira entrega gera uma revisão por sessão, com fonte reproduzível, data de vigência explícita e relatório de pesos por bloco. O operador compila a revisão correspondente. O indicador só calcula nas datas cobertas pelo manifesto. Para testes de várias datas, utilizar as revisões e carteiras correspondentes, agregando os resultados ao final. Sem dados históricos de composição e pesos adequados, marcar a data como indisponível.

### Painéis

- Finalidade da rota nativa: `src/indicadores/rastro-ibovespa.ntsl`, em uma janela própria no WIN de um minuto, com linha de saldo −100 a +100, referências zero e ±limiar, cobertura por peso e marcações de antecipação (amarelo), confirmação (verde), expiração (cinza) e interrupção identificada no diagnóstico. Os rótulos trazem direção e nível congelado do WIN, mas são ancorados na escala percentual do rastro. Mostrar indisponibilidade e horário fora do perfil de operação separadamente de saldo zero. O diagnóstico deve permitir inspecionar data e minuto, validade, massas de alta e baixa, cobertura, pesos ausentes, intervalo conservador e evento do WIN.
- Independente da rota da carteira integral, acrescentar a série `IBOVRT` à Correlação como retorno percentual em relação à própria referência (abertura ou fechamento da sessão anterior conforme `Considerar`). Validar ticker, feed, retorno, horários, histórico e sincronização; prover seleção explícita do `IBOV` oficial. Iniciar com a nova linha desativada e exigir que a série escolhida esteja conferida. A linha terá diagnóstico e elegibilidade para divergências próprios, usando a mesma lógica causal da Correlação. Acrescentar um plot e um slot de diagnóstico sem renumerar os existentes; confirmar suporte no terminal e atualizar os limites e índices dos históricos do detector. Comparar saídas antigas e novas com a linha desativada.

## Plano de implementação e critérios de avanço

| Etapa | Entrega | Evidência de conclusão |
| --- | --- | --- |
| 1. Consolidar os requisitos | PRD, spec e tarefas em `.scratch/rastro-ibovespa/`; adendo na documentação da Correlação | Critérios rastreáveis, contrato por candle e casos de teste com resultados esperados antes do código |
| 2. Sondar a agregação nativa | Dois indicadores próprios mínimos com saídas distintas, agregados em uma terceira estratégia. Se funcionarem, repetir com dois blocos de 16 ativos distintos | Compilação na versão/licença do operador, acesso às três saídas, contagem efetiva de ativos acima de 30, alinhamento de minutos fechados e resultado comparado a somas conhecidas |
| 3. Validar a carteira e as séries | Manifesto diário, aquisição comprovada, gerador determinístico, sondas de qualidade dos dados e teste final com todos os componentes em três ou mais blocos na rota A | Universo completo, validação de pesos, arquivo bruto e hash, correspondência com gráficos individuais, relatório de cobertura por minuto, capacidade e estabilidade em histórico e durante o pregão. Para a rota A, confirmar atualização integral da composição |
| 4. Implementar a linha IBOVRT na Correlação | Implementação independente em `correlacao.ntsl`, diagnóstico adicional, seleção de IBOV e regressão | Compilar e conferir ambos os tickers, retornos por sessão e divergências. Comparar os 12 plots anteriores, médias, segmentos e parâmetros com a revisão de referência |
| 5. Construir o rastro integral | Motor de pivôs, participação e agregação, avisos, estados, plots e diagnóstico da arquitetura homologada | Regressão do fonte, partições disjuntas, igualdade com somatório de referência, execução repetida determinística e critérios de cobertura e publicação em histórico controlado |
| 6. Homologar no Profit | Fontes verificadas com `./scripts/verificar-indicador.ps1 -Indicador <indicador>`, registro de SHA-256, build, licença, ticker, data, gráfico e entradas | Compilação da revisão efetiva, inspeção histórica e acompanhamento em pregão. Teste em Replay condicionado à confirmação de dados auxiliares corretos na carteira integral |
| 7. Avaliar a hipótese | Base de eventos e avaliação em pregões de calibração e em período cronológico posterior | Número de oportunidades, avisos, confirmações, expirações, interrupções, cobertura, taxa de confirmação, distribuição de antecedência e referência de comparação. Registrar limitações de amostra e de dados |

A etapa 4 pode avançar de forma independente após a aprovação da implementação, inclusive se a rota integral estiver em investigação. A implementação do motor integral na etapa 5 depende da comprovação da arquitetura e dos dados das etapas 2–3. Na hipótese de falha da agregação nativa, apresentar o resultado da sonda e deliberar sobre a rota externa antes de assumir essa expansão de ambiente.

### Casos mínimos de regressão antes da homologação

| Caso | Resultado esperado |
| --- | --- |
| Platô seguido por `PeriodoPivo` candles, ou pivô ainda incompleto | Uma origem no último candle do platô, somente após confirmação; candidato incompleto fica indisponível |
| Fechamento igual ao nível, pavio além e fechamento posterior estrito | Evento somente no fechamento estrito; um por origem |
| Rompimento em `t`, nenhuma nova ocorrência e janela 5 | Ativo direcional de `t` a `t+4`, neutro em `t+5` |
| Alta seguida de baixa de um componente, antes da expiração | O último rompimento substitui o anterior e o peso é contado apenas uma vez |
| Pesos globais de alta 58, baixa 12, neutros 30 | Cobertura 100, rastro +46; espelho de baixa −46 |
| Cobertura 95, saldo +36 / +32, limite 30 | Intervalos +31 a +41 / +27 a +37; primeira configuração elegível e segunda inelegível. Espelhar a baixa |
| Cobertura 94,99 ou ausência de manifesto diário | Rastro e novos avisos indisponíveis, diagnóstico registra a causa |
| Ausência de uma ação, retorno após lacuna ou barra repetida | Peso ausente permanece desconhecido, sem redistribuição; aquecimento e estado reiniciados de acordo com a validade da série |
| Blocos independentes, bloco ausente, divergência de data ou revisão | A soma coincide com cálculo integral quando válida. Peso do bloco ausente fica desconhecido. Revisão incompatível bloqueia a operação |
| Pivô WIN conhecido, distância 0,5 ATR, cobertura 95 e limiar conservador exatamente 30 | Aviso elegível desde que o nível ainda esteja inteiro. Fora de qualquer limite, omitir aviso |
| Rompimento simultâneo WIN e carteira, confirmação no último candle permitido e expiração | Respeitar a sequência e o horizonte definidos na tabela de publicação |
| Mudança de pivô, repetição/recarga, nova sessão ou lacuna no WIN | Nível congelado, aviso único por origem e interrupção registrada quando o resultado não é observável |
| Mudança de dados futuros após um instante de publicação | Eventos e valores já conhecidos até esse instante permanecem iguais |

## Avaliação histórica e em pregão

Conferir três modalidades de evidência separadamente. O histórico OHLC por minuto serve à reconstrução e à avaliação cronológica da hipótese. O pregão registra a latência real, o momento da disponibilidade e a estabilidade do indicador. O Replay só comprova a dinâmica intermercados quando as séries auxiliares também são efetivamente reproduzidas no minuto correto. O limite documentado de cinco ativos no Ultra impede pressupor o Replay nativo integral.

Registrar por aviso a data, direção, origem e nível congelado do pivô, minuto do candle de referência, momento de publicação, preço do WIN, distância em ATR, pesos de alta e baixa, cobertura, intervalo conservador, estado terminal, minuto do desfecho e revisão. Calcular taxa de confirmação sobre casos com desfecho observável (`confirmados / (confirmados + expirados)`), informar interrupções e avisos ainda pendentes à parte e informar quantos minutos tiveram cobertura elegível.

Para a comparação, selecionar oportunidades do WIN por direção, distância em ATR, horário da sessão e nível estrutural elegível, com horizonte de dez candles e amostras sem sobreposição do mesmo nível. Comparar oportunidades equivalentes sem exigência de rastro com os avisos emitidos. Separar cronologicamente os dias de calibração dos dias de avaliação, registrar todos os parâmetros empregados e reportar a quantidade de eventos junto às taxas e tempos de antecedência. O aceite funcional depende da reprodução dos casos especificados e da homologação dos dados. A eficácia preditiva é uma hipótese a medir.

## Questões em aberto para aprovação

1. Priorizar a rota nativa por blocos no Profit Pro e condicionar a rota externa a nova decisão após a sonda, ou aceitar desde já uma implementação em painel externo caso a integração nativa integral seja inviável?
2. Aprovar o contrato de cálculo proposto, incluindo o aquecimento após lacunas e o acompanhamento de avisos válidos quando a cobertura da carteira cair, desde que o WIN continue observável.

As decisões anteriores do operador estão registradas nas seções correspondentes. A revisão técnica identifica a necessidade de homologar a agregação e apresenta as alternativas e os detalhes de cálculo para aprovação antes do início do código.
