# Especificação — Delta Persistence & Acceleration

## Interface

Estratégia de Indicadores independente, inserida em nova janela. Suporte e primeira homologação em gráficos temporais de 1 e 5 minutos, com WIN de vencimento fixo. As funções `AgressionVolBuy` e `AgressionVolSell` fornecem a agressão executada por candle. A licença, a unidade em contratos e a disponibilidade histórica serão confirmadas no Profit.

| Entrada | Padrão | Validação |
| --- | ---: | --- |
| `JanelaCandles` | 3 | Inteiro de 2 a 50 |
| `MinPersistenciaPct` | 60.0 | Maior que 50 e até 100 |
| `MinPressaoPct` | 20.0 | Maior que 0 e até 100 |
| `MinVariacaoPressaoPP` | 10.0 | Maior que 0 e até 100 |
| `MinVariacaoCadenciaPct` | 20.0 | Maior que 0 e até 100 |

Os intervalos de configuração mantêm uma janela de pelo menos dois candles, uma maioria direcional e limiares de variação positivos. O limite de 50 candles mantém a consulta em até 100 barras por cálculo. Os parâmetros de apresentação seguem o padrão do Delta Efficiency, com `MostrarPainel(True)`, `TamanhoFontePainel(10)`, `RecuoPainelBarras(64)`, `CorTextoPainel(clWhite)`, `CorCabecalhoPainel(clAqua)` e `ModoDesenhoPainel(0)`. Limitar fonte a 8–18, recuo a 1–512 e ao histórico disponível; modo 1 utiliza o desenho alternativo.

## Dados e sequência causal

- Ler data e horário de abertura, período/tipo gráfico, fechamento, compra e venda. A data deve ser positiva e o horário `HHMM` válido. Compra e venda devem ser não negativas, com soma positiva. Ambos os volumes zerados representam agressão indisponível. O fechamento é um campo de telemetria independente e recebe `NA` quando o OHLC não é válido.
- Manter a quantidade de candles válidos consecutivos como série derivada da barra anterior. Se a barra atual é válida, a anterior também e ambas têm a mesma data, exigir que o horário atual seja exatamente um período gráfico após o anterior. Virada da data ou lacuna recomeça a sequência em 1; barra inválida zera a contagem. Usar a data do gráfico e o horário em minutos para tratar corretamente a passagem de hora.
- Para uma barra de índice `i`, a janela recente inclui `i−N+1` até `i`; a anterior inclui `i−2N+1` até `i−N`. A sequência deve conter pelo menos N barras válidas para a primeira janela e 2N para as duas. Nenhuma consulta ultrapassa o histórico disponível. As duas janelas se deslocam uma barra por fechamento.
- Calcular séries a partir de dados por barra e lags, de modo determinístico. Calcular a janela recente consultando N observações e recuperar a janela anterior dos resultados de N barras atrás quando houver 2N observações válidas consecutivas. A reexecução de uma barra deriva da mesma série histórica. A apresentação usa exclusivamente resultados de candles fechados. O Profit será usado para conferir o reprocessamento da barra antecessora na chegada da sucessora.

## Métricas e dominância

Para cada janela de N observações válidas, sejam `B = Σ compra`, `V = Σ venda`, `S = B−V` e `T = B+V`.

- Pressão relativa `P = 100 × S/T`, em percentual assinado de −100 a +100.
- Cadência líquida `F = S/N`, em contratos por candle, mantendo o sinal do saldo.
- Persistência direcional `Q = 100 × K/N`, com `K` igual ao número de candles cujo delta tem o mesmo sinal não nulo de S. Um candle válido de delta zero integra N. Se S = 0, Q é indisponível por ausência de lado agregado.
- Dominância `C` se S > 0, abs(P) ≥ `MinPressaoPct` e Q ≥ `MinPersistenciaPct`. `V` se S < 0 com os mesmos requisitos. `NEUTRA` se S = 0. `MISTA` se S ≠ 0 e ao menos um requisito falhar. `NA` quando a janela não está disponível.

Cada resultado mantém as somas, o saldo, a pressão, a cadência, a persistência, a contagem e a dominância de ambas as janelas quando disponíveis. Os cálculos utilizam valores sem arredondamento.

## Evolução híbrida

Quando ambas as janelas têm a mesma dominância C ou V, calcular as variações orientadas pelo lado dominante `s = +1` para C e `−1` para V.

`dP = s × (P_recente − P_anterior)` em pontos percentuais.

`dCAD = s × (F_recente − F_anterior)` em contratos por candle.

`dCAD% = 100 × dCAD / abs(F_anterior)` em percentual. A cadência anterior é diferente de zero quando há dominância.

Classificar cada variação como aumento quando maior ou igual ao limiar positivo, redução quando menor ou igual ao limiar negativo e estabilidade nos valores intermediários. Os limiares são inclusivos. A matriz produz o estado composto abaixo.

| Pressão / cadência | Aumenta | Estável | Diminui |
| --- | --- | --- | --- |
| Aumenta | `ACEL_CONF` | `ACEL_PARC` | `DIVERGENCIA` |
| Estável | `ACEL_PARC` | `ESTAVEL` | `DESAC_PARC` |
| Diminui | `DIVERGENCIA` | `DESAC_PARC` | `DESAC_CONF` |

Aceleração e desaceleração confirmadas exigem concordância das duas métricas. Quando apenas uma cruza o limiar e a outra permanece estável, a classificação é parcial. Variações em sentidos opostos geram divergência.

## Estados e precedência

| Condição | Estado | Motivo ou regra |
| --- | --- | --- |
| Configuração, período, horário ou agressão da barra atual inválidos | `INDISPONIVEL` | `CONFIG_INVALIDA`, `PERIODO_INCOMPATIVEL`, `SEM_HORARIO` ou `SEM_AGRESSAO`, nessa prioridade |
| Menos de N candles válidos consecutivos | `AQUECIMENTO` | `JANELA_RECENTE_INSUF` |
| Pelo menos N e menos de 2N válidos | `AQUECIMENTO` | `JANELA_ANTERIOR_INSUF`; métricas recentes disponíveis |
| Anterior sem dominância, recente C ou V | `INICIO` | Início de persistência |
| Anterior C e recente V, ou vice-versa | `INVERSAO` | Troca de lado |
| Anterior C ou V, recente sem dominância | `PERDA_PERSISTENCIA` | Perda de persistência |
| Anterior e recente sem dominância | `SEM_PERSISTENCIA` | `MISTA` ou `NEUTRA` conforme a janela |
| Dominância C/C ou V/V | Matriz híbrida | `OK` |

As variações orientadas recebem `NA` fora da matriz de dominância igual. Estados de evolução com duas janelas válidas têm motivo `OK`, incluindo início, inversão, perda e ausência de persistência. Um reinício intradiário ou de sessão deve aparecer no diagnóstico da sequência quando ocorre. Campos de janela indisponível recebem `NA`.

## Apresentação e telemetria

- Plot 1 apresenta P da janela recente em histograma, de −100% a +100%; Plot 2 é a linha zero de referência nos períodos e configurações suportados. Pressão zero válida aparece como ponto de cor do estado. Com janela recente indisponível, suprimir o Plot 1. A última barra permanece sem histograma até a chegada da sucessora.
- Usar cores distintas por estado. Paleta inicial RGB proposta: `ACEL_CONF` (49,214,92), `ACEL_PARC` (230,208,60), `ESTAVEL` (146,153,164), `DESAC_PARC` (255,160,64), `DESAC_CONF` (240,82,82), `DIVERGENCIA` (176,116,255), `INICIO` (45,210,205), `INVERSAO` (75,135,245), `PERDA_PERSISTENCIA` (180,120,75), `SEM_PERSISTENCIA` (205,205,205) e `AQUECIMENTO` (103,120,140). O sinal do histograma indica o lado do fluxo inclusive quando a dominância é mista. Ajustar contraste na homologação visual se necessário.
- Cabeçalho `DELTA_PERSISTENCE_ACCELERATION_V1 | ATIVO=<ticker> | PER=<min> MIN | EST=FECHADO | PUB=<data/hora da barra atual>` e cabeçalho de colunas `DATA/HORA | CLOSE | DOM | P_PCT | PERS_PCT | CAD | DP_PP | DCAD_PCT | EST`. Usar carimbos `YYYYMMDDTHHMM` no horário do gráfico, estados textuais e `DOM` igual a C, V, MISTA, NEUTRA ou NA. O separador de campos é ` | `. Exibir duas casas para preço, pressão, persistência e variações percentuais; quatro para cadência e demais quantidades de agressão. Sinais positivos explícitos para P, F e variações orientadas; campos indisponíveis em `NA`. O separador decimal efetivo depende do terminal.
- Exibir cinco registros dos candles fechados mais recentes, em ordem decrescente, incluindo registros indisponíveis e o carimbo quando válido. Preencher posições sem barra com `SEM_HISTORICO` no estado e `NA` nos demais campos. A janela recente pode publicar métricas em `AQUECIMENTO` quando completa. Para neutralidade, P e F são zero e PERS_PCT recebe `NA`.
- O diagnóstico do último candle fechado contém linha `REC` e linha `ANT`, com compra, venda, saldo, volume agressor, P, Q, F, DOM e quantidade válida da respectiva janela, quando disponíveis. Uma linha `DIAG` apresenta as agressões do último candle (`C`, `V`), sequência válida, reinício (`SESSAO`, `LACUNA`, `DADOS` ou `NA`), `DCAD` orientado em contratos por candle, `MOTIVO` e disponibilidade do fechamento. A linha `LIMITES` apresenta os cinco parâmetros ativos.
- Construir o box somente na última barra, com as séries dos lags 1 a 5. Reutilizar a convenção de `LineSegment` e o modo alternativo `HorizontalLineCustom` do Delta Efficiency. Usar Plot 3 como âncora de escala somente com o painel ativo; reservar espaço suficiente acima do histograma para todas as linhas. Ocultar o painel preserva dados, cores e histograma. Conferir o recuo, contraste, substituição dos textos e escala no terminal.

## Arquitetura e validação

### Complemento BOP aprovado

O [plano de integração aprovado](plano-balanca-do-poder.md) complementa esta especificação com as entradas `HabilitarBalancaPoder(False)`, `MinForcaBOP(0.10)`, `MinVariacaoBOP(0.05)`, `MinAvancoPrecoTicks(2)` e `MostrarMarcadoresBOP(True)`. A chamada nativa `BalanceOfPower(JanelaCandles, 0)` é sincronizada com as janelas adjacentes da agressão. A qualificação é avaliada após o estado de fluxo original e publicada somente em candles fechados. A seção [Classificação complementar](plano-balanca-do-poder.md#classificação-complementar) define as famílias `CONT`, `DESAC`, `PERDA`, `INV`, `INICIO`, `SEM_DOM`, os lados de referência e o grau de confirmação. As seções de validade, apresentação e calibração do plano definem o comportamento complementar, os campos do painel e as marcações de transição. Os critérios DPA-01 a DPA-11 continuam aplicáveis.

O fonte será `src/indicadores/delta-persistence-acceleration.ntsl`. A lógica por janela e os estados ficam no próprio indicador. Reutilizar as convenções de dados de agressão, carimbo, formatação, séries causais e box do Delta Efficiency, com cálculos de persistência e aceleração próprios. A regressão `scripts/testar-regressao-delta-persistence-acceleration.cjs` utilizará o interpretador NTSL local empregado pelas regressões existentes e casos com resultados previamente calculados. O teste observará as saídas de plot e box com entradas sintéticas e a homologação no Profit observará o gráfico, Footprint e Replay. Executar a regressão e `./scripts/verificar-indicador.ps1 -Indicador delta-persistence-acceleration` antes de entregar o fonte para compilação no Profit.

A consulta Context7 não encontrou documentação correspondente à NTSL. A pesquisa encontrou trechos indexados do manual oficial para as funções de agressão e reprocessamento das séries. A abertura direta do PDF falhou e a unidade, assinatura efetiva, disponibilidade por módulo e comportamento do terminal serão verificados na homologação. A calibração usará pregões distintos dos selecionados para a conferência final.

[PRD](prd.md) · [Delta Efficiency](../delta-efficiency/spec.md) · [Manual NTSL — funções de agressão](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=220) · [Footprint do Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/360061300911-Plugin-Tape-Reading-Gr%C3%A1fico-Tape-Reading-Footprint)
