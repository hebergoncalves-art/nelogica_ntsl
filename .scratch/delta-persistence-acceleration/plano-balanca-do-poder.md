# Avaliação e plano — Balança do Poder no Delta Persistence & Acceleration

## Objetivo e escopo

Avaliar a contribuição do BOP nativo do Profit para sinalizar continuidade do movimento, descontinuidade e inversão de fluxo em relação ao preço. O operador deve conseguir identificar a evolução da agressão executada e a resposta do preço durante o mesmo trecho do mercado.

- Avaliar a integração no [Delta Persistence & Acceleration](../../src/indicadores/delta-persistence-acceleration.ntsl), partindo do [PRD](prd.md) e da [spec](spec.md).
- Comparar a responsabilidade dos indicadores existentes, inclusive as duas integrações de BOP que já existem no projeto.
- Definir uma hipótese verificável de integração para o WIN em 1 e 5 minutos, com publicação por candle fechado e comparação no Profit Pro.

## Parecer técnico

A integração faz sentido como medida complementar da resposta direcional do preço. O BOP suaviza `(Close − Open) / (High − Low)` na escala −1 a +1. O delta mede agressões executadas. A eficiência do fluxo depende, entre outras coisas, da liquidez passiva disponível, de modo que pressão agressora e resposta do preço podem divergir. O BOP compartilha o OHLC com as demais medidas de preço e não fornece informação independente de volume, ordens passivas ou absorção efetiva.

A função nativa é `BalanceOfPower(Media, Tipo)`. O padrão da plataforma é 14 períodos com média aritmética (tipo 0). Os tipos de média e a assinatura constam do [manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=241). A fórmula e o padrão constam da [Central de Ajuda Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/11642427517595-Balan%C3%A7a-de-Poder). A contribuição incremental para os três sinais é uma hipótese a testar em histórico e Replay.

A [pesquisa técnica](pesquisa-bop.md) reúne as referências, as limitações da fórmula e uma alternativa de arquitetura para uma fonte BOP independente. A consulta Context7 não encontrou biblioteca de NTSL e a documentação PDF foi consultada pelos trechos indexados.

### O ponto de integração mais adequado

| Indicador | Responsabilidade | Uso recomendado do BOP |
| --- | --- | --- |
| Delta Persistence & Acceleration | Dominância, persistência, pressão e cadência em janelas adjacentes | Prioridade. Qualificar continuidade, perda e inversão por resposta direcional do preço. |
| [CVD Divergence](../../src/indicadores/cvd-divergence.ntsl) | Divergências de preço e oscilador em pivôs confirmados | Já possui BOP nativo habilitável e é o local apropriado para divergência regular de preço versus BOP entre extremos. |
| [Absorption & Exhaustion Confirmed](../../src/indicadores/absorption-exhaustion-confirmed.ntsl) | Hipóteses de absorção/exaustão com confirmação por reação | Já possui BOP como fonte opcional. Pode fornecer evidência contextual quando agressão e preço se desacoplam. |
| [Delta Efficiency](../../src/indicadores/delta-efficiency.ntsl) | Deslocamento por unidade de intensidade agressora | Boa leitura complementar de esforço versus resultado, já normaliza o movimento por ATR. Benefício marginal do BOP a avaliar posteriormente. |
| [SMC](../../src/indicadores/smc.ntsl) | BOS, CHoCH, liquidez e estrutura de mercado | Usar suas marcações como contexto estrutural para eventual reversão de preço. |
| [Engolfos Footprint](../../src/indicadores/engolfos-footprint.ntsl) | Gatilhos de Price Action e fluxo em candles específicos | Avaliação de filtro opcional possível após demonstrar ganho incremental, pois o motor já contém critérios de preço. |

As duas integrações de BOP existentes têm homologação pendente na revisão atual, conforme os planos de [CVD Divergence](../cvd-divergence/plano-rsi-balanca-do-poder.md) e [Absorption & Exhaustion](../absorption-exhaustion-confirmed/plano-balanca-do-poder.md). A [homologação do Delta Persistence](tasks/04-validar-fonte-profit.md) e a [calibração em Replay](tasks/05-validar-replay-painel.md) também estão pendentes.

## Decisão aprovada

O operador escolheu a opção 1, confirmação complementar e opcional. O estado primário do fluxo continua sendo definido pela agressão executada. O BOP qualifica a relação entre fluxo e preço, fornecendo evidência de concordância, desacordo ou sustentação insuficiente. Mesmo uma inversão com resposta tardia do BOP continua observável pelo estado `INVERSAO`.

O estado original `DIVERGENCIA` da DPA refere-se à discordância entre pressão e cadência. A leitura complementar terá identificação própria para distinguir esse estado da relação entre fluxo e preço e da **Confluência** de um gatilho de Price Action definida no [glossário](../../GLOSSARY.md).

## Design técnico aprovado para implementação

### Responsabilidade dos cálculos

1. O motor atual da DPA calcula agregados, dominância e o estado de evolução da agressão em duas janelas.
2. A leitura complementar obtém o BOP nativo das mesmas janelas e mede o deslocamento dos fechamentos na janela recente.
3. Um classificador complementar usa as duas evidências de preço para qualificar o estado de fluxo, em uma leitura com lado e grau de confirmação explícitos.
4. O box e os marcadores opcionais publicam exclusivamente resultados de candles fechados. O histograma tem pressão relativa como unidade e suas cores continuam indicando os estados de fluxo da DPA.

```mermaid
flowchart TD
    A[Agressões de compra e venda] --> D[Motor DPA atual]
    D --> P[Pressão, persistência, cadência e estado]
    H[OHLC dos candles] --> B[BOP nativo das duas janelas]
    H --> M[Deslocamento recente em ticks]
    P --> Q[Qualificação da relação preço-fluxo]
    B --> Q
    M --> Q
    P --> G[Histograma original]
    Q --> T[Box e marcadores opcionais]
```

### Comparação temporal

O DPA atual usa duas janelas adjacentes de N candles, normalmente N=3. A proposta tática usa `BalanceOfPower(JanelaCandles, 0)` nos pontos `t` e `t−N`, sem segunda suavização. Com média aritmética e dados válidos, cada valor representa a resposta direcional na mesma janela do respectivo cálculo de pressão e cadência. Para medir avanço líquido, usar `Close[t] − Close[t−N]`, com limiar expresso em ticks. O BOP expressa o comportamento relativo ao range dos candles, enquanto o deslocamento verifica se os fechamentos realmente avançaram.

```text
Janela anterior       Janela recente
 t−5   t−4   t−3   |   t−2   t−1    t   |  t+1
        BOP_ANT     |        BOP_REC     |  publicação
                     < movimento de Close[t−3] até Close[t] >
```

No exemplo N=3, o BOP anterior termina em `t−3`, o recente termina em `t`. As duas janelas não possuem candles em comum. A barra `t+1` serve como evidência de encerramento de `t`, conforme a convenção atual de publicação da DPA, sem compor as métricas do sinal. O box registra o carimbo de abertura de `t` e a publicação após seu fechamento. Em 1 minuto, as duas janelas cobrem 6 minutos. Em 5 minutos, cobrem 30 minutos.

Com N=3, comparar BOP(3,0) entre as duas janelas dá prioridade à resposta tática. BOP(14,0) permanece uma referência comparativa mais lenta. No gráfico de 5 minutos, 14 candles cobrem 70 minutos, contra 15 minutos da janela de fluxo. Testar sensibilidade com N=3 e N=5, além do BOP nativo de 14, com observações comparáveis. A equivalência matemática, o tratamento de amplitude zero e a estabilização após lacunas ou viradas de data devem ser conferidos no Profit.

### Entradas e validações

Parâmetros iniciais propostos para experimentação, sujeitos a homologação. `JanelaCandles` continua configurável de 2 a 50 e é aplicado também como período do BOP. A média aritmética é usada para que cada leitura tenha a mesma extensão temporal da respectiva janela de fluxo. BOP(14,0) permanece uma referência externa para comparação na homologação.

| Parâmetro | Inicial | Validação e papel |
| --- | ---: | --- |
| `HabilitarBalancaPoder` | False | Ativar os cálculos, a qualificação e sua apresentação. |
| `MinForcaBOP` | 0,10 | Maior que zero e até 1. Magnitude mínima de BOP direcional, inclusive. |
| `MinVariacaoBOP` | 0,05 | Maior que zero e até 2. Diferença absoluta mínima de BOP para fortalecimento ou enfraquecimento, inclusive. |
| `MinAvancoPrecoTicks` | 2 | Inteiro positivo. Deslocamento mínimo do fechamento, em ticks, para direção de preço. |
| `MostrarMarcadoresBOP` | True | Exibir marcadores de confirmação quando o BOP estiver habilitado. Independente de `MostrarPainel`. |

O bloco complementar tem sua própria validação de configuração. Limiares inválidos, tick indisponível ou preço inválido tornam apenas a qualificação indisponível. Os cinco parâmetros originais de cálculo da DPA mantêm suas regras. Avaliar normalização futura por ATR se o limiar fixo em ticks mostrar sensibilidade excessiva ao regime de volatilidade.

### Séries e validade por candle

- Chamar `BalanceOfPower(JanelaCandles, 0)` uma vez por avaliação de barra, com o recurso habilitado e a configuração e o tipo de gráfico compatíveis. A leitura nativa deve percorrer o histórico mesmo durante o aquecimento. A disponibilidade da agressão em uma barra segue a validação própria da DPA. Verificar a inicialização da função no Profit, inclusive OHLC de amplitude zero.
- Aproveitar a série `precoValido` e acrescentar uma sequência de OHLC utilizável para BOP, exigindo `High > Low`, horário válido e continuidade de data e minuto. Reiniciar a sequência após OHLC inválido, amplitude zero, lacuna e troca de data. Doji com amplitude positiva é válido. Exigir 2N candles utilizáveis consecutivos, 2N candles de agressão válidos consecutivos segundo a DPA e ambos os resultados nativos na faixa [−1,+1]. Zero nativo é um valor válido. O primeiro resultado completo surge após a barra de índice 2N−1 fechar, quando os requisitos estão satisfeitos.
- Usar o valor BOP da série atual e o valor de N barras atrás. Validar o lag antes de acessá-lo. Ler `MinPriceIncrement` e exigir incremento positivo. Usar `Close − fechamentoBarra[JanelaCandles]`, com comparação em unidades de preço contra `MinAvancoPrecoTicks × MinPriceIncrement` e apresentação assinada em ticks.
- Calcular o lado de referência com base nas dominâncias. Usar o lado recente quando houver dominância recente e o anterior durante `PERDA_PERSISTENCIA`. Em `SEM_PERSISTENCIA`, oscilador e movimento recebem valores quando válidos, enquanto as métricas orientadas e a confirmação recebem `NA`.
- Manter lado, leituras, motivos e valores como séries determinadas pelos dados históricos. Resetar os valores e indicadores de disponibilidade em cada avaliação. A barra em formação pode ter cálculo interno, mas a apresentação do resultado completo permanece condicionada ao fechamento. O painel consulta lags 1 a 5, como atualmente.
- Quando o BOP estiver desabilitado, preservar as chamadas de desenho, cabeçalhos, diagnóstico, escalas e resultados da revisão original. Com BOP habilitado, os estados e os plots do fluxo permanecem os da DPA, sujeitos apenas à reserva adicional de espaço do box e aos marcadores opcionais.

Tratar separadamente os motivos propostos `CONFIG_BOP_INVALIDA`, `BASE_INDISPONIVEL`, `SEM_TICK`, `AQUECIMENTO_FLUXO`, `OHLC_INVALIDO`, `AMPLITUDE_ZERO`, `AQUECIMENTO_PRECO`, `BOP_INVALIDO` e `OK`. Exibir motivo específico para a barra atual sem OHLC ou amplitude e `AQUECIMENTO_PRECO` enquanto a sequência não se recompuser. Ausência de dominância com séries válidas é uma condição operacional, com motivo `OK` e confirmação `NA`.

### Cálculo da direção e da evolução

Sejam `BA` e `BR` os valores BOP anterior e recente, `s` o lado de referência (+1 compra, −1 venda), `M` o deslocamento recente em ticks, `F` o limiar de força BOP, `V` o limiar de variação e `T` o limiar de movimento.

| Métrica | Regra |
| --- | --- |
| Direção BOP anterior/recente | C se BOP ≥ F, V se BOP ≤ −F, neutra entre os limites. |
| Variação BOP orientada | `DBOP = s × (BR − BA)`, em unidade BOP. |
| Evolução BOP | `FORTALECE` se DBOP ≥ V, `ENFRAQUECE` se DBOP ≤ −V, `ESTAVEL` nos valores intermediários. |
| Movimento recente | C se M ≥ T, V se M ≤ −T, neutro entre os limites. |
| Resposta BOP alinhada | `s × BR ≥ F`. Resposta contrária se `s × BR ≤ −F`. |
| Movimento alinhado | `s × M ≥ T`. Movimento contrário se `s × M ≤ −T`. |

Os valores são comparados antes da formatação exibida. Testar igualdade nos limiares e valores imediatamente adjacentes, inclusive os casos vendedores. A variação orientada expressa diferença na escala BOP e tem domínio [−2,+2]. O sinal de DBOP positivo significa mudança favorável ao lado de referência recente ou anterior, conforme o evento. Na inversão, por exemplo, o lado de referência é o novo lado e a transição de BOP +0,26 para −0,23 gera DBOP +0,49.

### Classificação complementar

O campo `LEIT` representa a família observada no estado primário da DPA. O campo `CONF` representa a confirmação pela resposta do BOP e do deslocamento do preço. O lado (`C` ou `V`) acompanha a família. O campo original `EST` continua informando o tipo exato de evolução da agressão.

| Estado primário DPA | LEIT | Lado de referência |
| --- | --- | --- |
| `ACEL_CONF`, `ACEL_PARC`, `ESTAVEL`, `DIVERGENCIA` | `CONT` | Dominância recente (igual à anterior) |
| `DESAC_CONF`, `DESAC_PARC` | `DESAC` | Dominância recente (igual à anterior) |
| `PERDA_PERSISTENCIA` | `PERDA` | Dominância anterior |
| `INVERSAO` | `INV` | Nova dominância recente |
| `INICIO` | `INICIO` | Dominância recente |
| `SEM_PERSISTENCIA` | `SEM_DOM` | NA |
| `AQUECIMENTO`, `INDISPONIVEL` | `NA` | NA |

Nas famílias `CONT`, `INV` e `INICIO`, a confirmação tem a seguinte matriz. Cada direção está expressa relativamente ao lado de referência.

| BOP recente / movimento | Alinhado | Neutro | Contrário |
| --- | --- | --- | --- |
| Alinhado | SIM | PARCIAL | DESACORDO |
| Neutro | PARCIAL | SEM | DESACORDO |
| Contrário | DESACORDO | DESACORDO | DESACORDO |

Um `CONT_C/SIM` indica dominância compradora em ambas as janelas e resposta de alta no preço. Se DBOP estiver diminuindo, o box registra enfraquecimento, inclusive com convergência atual. O estado `DIVERGENCIA` permanece visível para informar que pressão e cadência discordam. Uma `INV_V/SIM` indica dominância anterior compradora e recente vendedora, BOP vendedor e movimento negativo. A direção do BOP anterior é informada para identificar se o oscilador antecipou a mudança.

Nas famílias `DESAC` e `PERDA`, a pergunta é se existe evidência complementar de menor sustentação do lado originalmente dominante. Definir dois critérios distintos.

- Evidência BOP: `DBOP ≤ −V` ou `s × BR < F`. Isso abrange queda significativa da força orientada, neutralidade ou oposição atuais. Uma BOP anteriormente neutra e ainda neutra representa ausência atual de apoio pelo preço. O campo de evolução informa se houve efetiva queda da BOP.
- Evidência de movimento: `s × M < T`, isto é, o deslocamento recente permanece neutro ou contrário ao lado de referência.

| Evidência de menor sustentação no BOP | Evidência no movimento | CONF |
| --- | --- | --- |
| Sim | Sim | SIM |
| Sim | Não | PARCIAL |
| Não | Sim | PARCIAL |
| Não | Não | SEM |

Uma perda de persistência compradora com BOP comprador e preço ainda avançando permanece `PERDA_C`, qualificada conforme os dois critérios. `PERDA_C/SIM` significa perda de sustentação da compra e não constitui por si só sinal de venda. A inversão requer dominância oposta nas duas janelas. A reversão estrutural do movimento de preço pode ser analisada com CHoCH/BOS do SMC existente.

Se o BOP ou o movimento forem indisponíveis, a família e o lado derivados do fluxo podem continuar disponíveis, mas o grau de confirmação recebe `NA`. Em `SEM_DOM`, disponibilizar as observações de preço sem emitir uma confirmação direcional. O recurso atua somente quando habilitado.

### Casos de referência para os testes

Os casos DPA-BOP-01 a DPA-BOP-10 abaixo usam N=3, os limites atuais do DPA, força BOP mínima de 0,10, variação mínima de 0,05 e movimento mínimo de 2 ticks. Os agregados de pressão e cadência supõem que todos os candles das janelas têm delta uniforme e, portanto, persistência de 100% quando o saldo é diferente de zero. Os valores de BOP são retornos simulados da função nativa nos extremos das janelas. No Profit, confrontar os valores com OHLC real.

| Caso | Pressão (%) ant → rec | Cadência (contratos/candle) ant → rec | BOP ant → rec | Movimento recente (ticks) | EST esperado | LEIT / CONF |
| --- | --- | --- | --- | ---: | --- | --- |
| DPA-BOP-01 | +24 → +40 | +240 → +400 | +0,18 → +0,32 | +24 | ACEL_CONF | CONT_C / SIM |
| DPA-BOP-02 | −24 → −40 | −240 → −400 | −0,18 → −0,32 | −24 | ACEL_CONF | CONT_V / SIM |
| DPA-BOP-03 | +30 → +30 | +300 → +300 | +0,32 → +0,24 | +4 | ESTAVEL | CONT_C / SIM, BOP ENFRAQUECE |
| DPA-BOP-04 | +40 → +25 | +400 → +250 | +0,34 → +0,19 | +10 | DESAC_CONF | DESAC_C / PARCIAL |
| DPA-BOP-05 | +40 → +25 | +400 → +250 | +0,34 → +0,08 | 0 | DESAC_CONF | DESAC_C / SIM |
| DPA-BOP-06 | +35 → +14 | +350 → +140 | +0,31 → +0,08 | +14 | PERDA_PERSISTENCIA | PERDA_C / PARCIAL |
| DPA-BOP-07 | +35 → +14 | +350 → +140 | +0,31 → +0,08 | −3 | PERDA_PERSISTENCIA | PERDA_C / SIM |
| DPA-BOP-08 | +27 → +38 | +270 → +380 | +0,29 → −0,15 | −8 | ACEL_CONF | CONT_C / DESACORDO |
| DPA-BOP-09 | +36 → −32 | +360 → −320 | +0,26 → −0,23 | −20 | INVERSAO | INV_V / SIM |
| DPA-BOP-10 | +36 → −32 | +360 → −320 | +0,26 → +0,13 | +6 | INVERSAO | INV_V / DESACORDO |

Para esses exemplos, cada candle tem volume agressor total de 1.000 contratos, permitindo derivar diretamente compra e venda a partir da cadência. DPA-BOP-01, por exemplo, usa três candles com compra/venda 620/380 e três com 700/300. O espelho vendedor troca compra e venda, inverte BOP e deslocamento e conserva o grau de confirmação e o estado primário.

Outros critérios obrigatórios da implementação proposta.

| Caso | Evidência esperada |
| --- | --- |
| DPA-BOP-11 | Exercitar as nove combinações da matriz de confirmação de CONT/INV/INICIO e as quatro combinações de DESAC/PERDA. Espelhar compra e venda. |
| DPA-BOP-12 | `INVERSAO` com BOP já alinhado ao novo lado na janela anterior, BOP neutro, somente movimento alinhado e confirmação chegando após mudança de dominância. Publicar cada confirmação apenas quando disponível. |
| DPA-BOP-13 | Pressão e cadência divergentes com BOP e preço alinhados. Preservar `DIVERGENCIA` e mostrar `CONT/SIM`. Quando ambas as janelas ficam sem dominância, mostrar `SEM_DOM` sem confirmação direcional. |
| DPA-BOP-14 | Força exatamente ±0,10, variação exatamente ±0,05, movimento exatamente ±2 ticks, valores logo dentro e fora dos limites, BOP ±1 e BOP zero válido. |
| DPA-BOP-15 | Um candle plano ou OHLC inválido dentro das duas janelas, BOP nativo fora da faixa, tick inválido, configuração complementar inválida ou falta de agressão. Evidência de dados indisponíveis no campo correto e preservação dos cálculos válidos do fluxo. |
| DPA-BOP-16 | Aquecimento com 2N−1 e 2N candles, virada de pregão, lacuna, N=2, N=3, N=5 e N=50. A chamada nativa usa N e tipo 0. O resultado não consulta histórico além do disponível. |
| DPA-BOP-17 | BOP desligado reproduz os nove grupos de regressão existentes, inclusive desenho, escala e caixa de 11 linhas. Também conferir que mudanças nos parâmetros BOP desligado não alteram as saídas existentes. |
| DPA-BOP-18 | Barra aberta, reexecução de barra, chegada da sucessora, Replay e recarga. Ocultar painel ou marcadores, validar troca de estado, linhas de diagnóstico e repetição de cálculo sem duplicar marcadores. |
| DPA-BOP-19 | Comparação com BOP nativo e Footprint no WIN em 1 e 5 minutos. Confirmar assinatura, média, unidade, cálculos, timestamps, legibilidade, limites e estabilidade do histórico. |
| DPA-BOP-20 | Comparação histórica controlada entre DPA, DPA + movimento e DPA + movimento + BOP, conforme o protocolo de calibração. |

### Apresentação proposta

**Box de telemetria.** Com o BOP habilitado, acrescentar aos cinco registros fechados os campos compactos `BOP`, `DBOP`, `MOV_TK`, `LEIT`, `CONF`. `BOP` representa BR, `DBOP` é a variação orientada e `MOV_TK` informa o movimento assinado. Adotar quatro casas para BOP e DBOP, sinal explícito nos positivos e duas casas para movimento em ticks. `LEIT` inclui a família e o lado (por exemplo, `PERDA_C`). Preservar o carimbo dos registros e usar `NA` para campos indisponíveis. O diagnóstico complementar informa `BOP_ANT`, `BOP_REC`, direções anterior e recente, evolução BOP, direção de preço, sequência válida de OHLC, tick e motivo. A linha `BOP LIMITES` informa N, tipo de média e limiares ativos. O painel habilitado terá 13 linhas, com cálculo da altura baseado na quantidade efetiva de linhas. Os modos `LineSegment` e `HorizontalLineCustom` precisam mostrar as mesmas informações. A conferência visual em dois zooms decidirá ajustes de largura e fonte antes do aceite.

Exemplo ilustrativo de registros na ordem do box. Os valores à esquerda de `EST` são campos já existentes da DPA.

```text
EST                | BOP     | DBOP    | MOV_TK | LEIT    | CONF
INVERSAO           | -0.2300 | +0.4900 | -20.00 | INV_V   | SIM
PERDA_PERSISTENCIA | +0.0800 | -0.2300 | +14.00 | PERDA_C | PARCIAL
ACEL_CONF          | +0.3200 | +0.1400 | +24.00 | CONT_C  | SIM
```

**Histograma e marcadores.** `MostrarMarcadoresBOP=True` com BOP habilitado permite marcar transições relevantes. Publicar `CONT C/V`, `DESAC C/V`, `PERDA C/V` ou `INV C/V` quando CONF for `SIM`. A marcação de `DESAC` e `PERDA` comunica enfraquecimento do lado escrito. Publicar `DESACORDO C/V` nas famílias CONT ou INV com CONF=`DESACORDO`. Mostrar `INICIO`, `SEM_DOM` e a confirmação parcial somente no painel. Compra e venda usam verde e vermelho nas marcas de continuidade ou inversão, respectivamente. Desaceleração/perda usa âmbar e desacordo usa violeta. Alocar posição próxima à pressão histórica, deslocando o texto em relação ao zero para preservar legibilidade. Conferir `PlotText` no Profit em nova janela, inclusive a presença do ponto zero original.

- Gerar um marcador apenas na primeira barra fechada de cada sequência elegível com a mesma combinação de família, lado e confirmação. Uma mudança relevante (por exemplo, `PARCIAL` para `SIM`) gera novo marcador no momento em que a informação é conhecida. Repetições da mesma combinação em janelas sobrepostas são suprimidas. Uma barra intermediária inelegível encerra a sequência.
- Gerar no máximo um marcador complementar por candle fechado. Preservar o marcador histórico em recarga e Replay para entradas e dados iguais. Uma inversão cuja confirmação chega enquanto o estado permanece `INVERSAO` pode receber o marcador nesse candle. Se a confirmação surge após o estado mudar para continuidade, a marcação segue a família de continuidade observada naquele momento.
- O operador pode desligar somente os marcadores, somente o box ou toda a leitura BOP. A leitura habilitada aparece fora da lógica de cores do histograma. Alarmes e ordens automatizadas ficam fora do escopo proposto desta fase.

## Plano de implementação

As etapas abaixo foram aprovadas. Os identificadores das tarefas correspondem à sequência existente em `.scratch/delta-persistence-acceleration/tasks/`. Os critérios foram registrados no PRD, na spec e nos arquivos individuais de tarefas. As etapas de homologação e calibração dependem da compilação e da conferência no Profit pelo operador.

| Etapa / tarefa prevista | Entrega | Dependência e verificação |
| --- | --- | --- |
| 06 — Consolidar design e linha de base | Atualizar PRD, spec e tarefas com a decisão aprovada, regras, parâmetros, painel e critérios DPA-BOP-01 a 20. Executar a regressão atual e conferir o SHA-256 antes de alterar o fonte. | Aprovação deste plano. Evidência da regressão original e revisão registrada. |
| 07 — Leitura nativa e sincronização | Acrescentar entradas, validação complementar, sequência de OHLC, chamada BOP, utilização da série com lag N e medida de deslocamento em ticks. | 06. Exercitar os testes DPA-BOP-14 a 17, verificando a assinatura nativa e os limites em testes locais. |
| 08 — Qualificação dos estados | Implementar o classificador após a lógica atual de estado e disponibilizar séries separadas para família, lado, grau de confirmação e evolução BOP. | 07. Exercitar DPA-BOP-01 a 13, 15 e os espelhos. Confirmar que os estados e cores atuais são preservados. |
| 09 — Telemetria e marcadores | Evoluir o box, escala auxiliar, diagnósticos, modos de desenho e marcadores controlados por parâmetro. | 08. Exercitar DPA-BOP-17 e 18, inclusive modo desativado, painel oculto, zero, transições e recarga. |
| 10 — Validação local e revisão | Executar regressão completa, verificar estrutura do fonte, registrar SHA-256, revisão e casos pendentes no Profit. | 07 a 09. Todos os casos locais precisam corresponder aos resultados esperados e os nove grupos anteriores precisam continuar passando. |
| 11 — Homologação Profit | Compilar como Estratégia de Indicadores, comparar valores com Footprint e BOP nativo e conferir os marcadores e o painel em histórico e Replay. Revalidar os critérios originais aplicáveis. | 10. DPA-BOP-19 e homologação da DPA base conforme tarefas 04/05. Conferir revisão, versão, contrato, período e parâmetros. |
| 12 — Calibração e comparação | Medir o ganho incremental, registrar resultados e concluir se os limites e regras iniciais têm utilidade operacional. | 11. DPA-BOP-20 e protocolo abaixo. |

### Arquivos previstos para a implementação

- `src/indicadores/delta-persistence-acceleration.ntsl` — manter a organização por candle, reutilizando `precoValido`, séries de fechamento, dominâncias, estados, funções de formatação e os mecanismos de desenho existentes. Integrar a lógica complementar entre a classificação primária e a apresentação. Aproveitar a chamada nativa e a validação por faixa dos indicadores existentes como referência.
- `scripts/testar-regressao-delta-persistence-acceleration.cjs` — ampliar o mesmo interpretador local já usado. O adaptador do runtime deve oferecer `BalanceOfPower` e registrar seus argumentos, a exemplo das regressões de CVD e Absorption & Exhaustion. Preparar retornos BOP injetados para testes da matriz, além de fixtures em que o stub calcula a média aritmética a partir de OHLC válido para verificar o alinhamento temporal. As saídas simuladas conferem a nossa lógica, e a equivalência da função nativa será verificada no Profit.
- `.scratch/delta-persistence-acceleration/prd.md`, `spec.md` e `tasks/06-*.md` a `tasks/12-*.md` — consolidar requisitos aprovados, pseudorregras, critérios e evidências de validação.

Após cada revisão local relevante, executar:

```powershell
node scripts/testar-regressao-delta-persistence-acceleration.cjs
./scripts/verificar-indicador.ps1 -Indicador delta-persistence-acceleration
```

## Protocolo de calibração e verificação operacional

### Paridade no Profit

Usar o WIN com vencimento fixo, em 1 e 5 minutos, uma instância da DPA por janela. Inserir a Balança do Poder nativa no mesmo gráfico, com média aritmética e o mesmo N. Verificar também a referência nativa de 14 períodos. Conferir `MinPriceIncrement` do ativo, valores BOP nos dois extremos das janelas, o avanço em ticks, carimbos, valores primários da DPA e confirmação complementar. A comparação segue a precisão visual disponível e a precisão calculada em testes locais. Incluir candles planos, dojis, primeiras barras, lacunas, mudança de pregão e reavaliação em Replay. Documentar divergências do nativo antes de fechar o aceite. A compilação ou a leitura de um gráfico isolado é evidência parcial.

### Ganho incremental

Comparar os três modelos no mesmo universo de barras fechadas elegíveis, separando os períodos de 1 e 5 minutos.

| Modelo | Evidência |
| --- | --- |
| A | Estado e dominância da DPA. Usar o primeiro candle fechado que apresenta a família e o lado elegíveis. |
| B | DPA + movimento em ticks. Qualificar no primeiro candle fechado da sequência com movimento alinhado para CONT/INV ou sem avanço direcional suficiente para DESAC/PERDA. |
| C | DPA + movimento em ticks + BOP. Qualificar no primeiro candle fechado com `CONF=SIM` da família e do lado. Registrar também `PARCIAL`, `SEM` e `DESACORDO`. |

Comparar os eventos de cada família e lado, inclusive os casos rejeitados pelo BOP. Para evitar inflar a contagem pelas janelas sobrepostas, usar como unidades principais as transições de família/lado da DPA, com o primeiro candle de confirmação de cada modelo durante a mesma sequência. Registrar também a cobertura por candle para análise de sensibilidade. Medir o atraso em candles em relação ao primeiro estado elegível da DPA. Uma nova família encerra a sequência anterior e uma confirmação tardia precisa estar disponível na família corrente.

Definir um recorte inicial de pelo menos cinco pregões para explorar parâmetros e outros cinco para avaliação, ampliando quando uma família tiver poucas observações. Separar períodos de tendência, lateralização e volatilidade elevada e registrar contagens por classe. Usar as mesmas sessões e parâmetros previamente fixados na avaliação comparativa, incluindo as barras válidas para os três modelos. As barras usadas para calibração ficam fora da avaliação final.

Para CONT e INV, medir o deslocamento de fechamentos a três e cinco candles futuros, orientado pelo lado de referência conhecido na publicação. Classificar avanço quando o deslocamento futuro atingir ao menos 2 ticks nessa direção, retorno contrário quando atingir 2 ticks no sentido oposto e neutralidade entre os limites. Para DESAC/PERDA, avaliar falha de continuação do lado anterior, definida inicialmente como avanço futuro inferior a 2 ticks naquele lado, distinguindo os casos de retorno contrário. Excluir da medição de cada horizonte os casos em que os candles futuros ultrapassam sessão, lacuna ou fim do histórico e registrar a quantidade excluída. Calcular os desfechos somente após o sinal fechado e apenas para avaliação retrospectiva.

Para cada modelo e família, registrar quantidade de eventos elegíveis, cobertura de confirmação, percentual de desfechos favoráveis, neutros e contrários, mediana de deslocamento orientado e atraso mediano em relação à DPA. Comparar também as observações do modelo B que ficam em `PARCIAL`, `SEM` ou `DESACORDO` no modelo C. O objetivo é verificar se o BOP acrescenta discriminação além do deslocamento, com cobertura e latência adequadas. Se o modelo C apresentar desempenho semelhante ou inferior ao B, revisar os limiares ou o papel do BOP antes de definir parâmetros operacionais. Os parâmetros propostos para implementação são valores iniciais experimentais, e a evidência de utilidade depende dessa comparação.

## Aprovação e andamento

O operador aprovou o plano completo e autorizou expressamente iniciar a implementação, incluindo os parâmetros experimentais, a confirmação complementar, o painel e os marcadores opcionais. Confirmou a apresentação como histograma em janela própria. Os valores operacionais definitivos serão determinados na homologação e calibração.

Em 21/12/2026, concluídas localmente as etapas [06](tasks/06-consolidar-bop.md) a [10](tasks/10-validar-local-bop.md). Os 17 grupos de regressão do DPA passaram, incluindo os nove originais. A revisão local conferida tem SHA-256 `8ac95363e3c2e8f915b7ae6a1728af122c06d8edd3fcf8207ebd898532c8f9fb`. A [homologação no Profit](tasks/11-homologar-bop-profit.md) e a [calibração](tasks/12-calibrar-bop.md) estão pendentes.
