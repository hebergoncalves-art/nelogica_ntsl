# Evolução do CVD Divergence — RSI e Balança do Poder

Ampliar o indicador `cvd-divergence.ntsl` do Profit Pro para identificar também divergências entre o preço e os indicadores nativos RSI (IFR) e Balança do Poder. O operador poderá habilitar ou desabilitar essas fontes.

## Escopo

- Integrar as duas séries nativas ao indicador existente.
- Permitir habilitar cada fonte independentemente e emitir suas próprias divergências. O operador pode utilizar CVD, RSI, Balança do Poder ou qualquer combinação.

## Comportamento atual

O CVD Divergence confirma pivôs independentes de preço e CVD por candles fechados, associa os extremos por proximidade temporal e oferece comparação estrutural ou consecutiva. Desenha segmentos no preço ou no painel de CVD conforme o modo de exibição. O espelho altista é opcional. Os detalhes e critérios anteriores estão no [PRD](prd.md) e na [especificação](spec.md).

## Fontes independentes (decisão confirmada)

Cada fonte pode sinalizar uma divergência sem exigir confirmação das outras. Os estados de pareamento e o histórico de comparação de cada fonte serão independentes. RSI e Balança do Poder usam o histórico de preços e podem operar em candles válidos sem dados de agressão. O CVD conserva sua validação de fluxo.

Parâmetros aprovados `HabilitarCVD(True)`, `HabilitarRSI(False)` e `HabilitarBalancaPoder(False)` mantêm o CVD como única fonte ativa inicialmente.

Exemplo hipotético de divergência regular baixista com todas as fontes habilitadas.

| Série | Primeiro topo | Segundo topo | Sinal |
| --- | ---: | ---: | --- |
| Preço | 130.000 | 130.300 | Referência |
| CVD | 8.000 | 9.000 | Sem divergência |
| RSI | 74 | 64 | RSI DIV BAIXA |
| Balança do Poder | Maior | Menor | BOP DIV BAIXA |

Se várias fontes sinalizarem no mesmo pivô, o gráfico identifica todas as fontes participantes em um rótulo por direção.

## Séries nativas

| Série | Função NTSL | Configuração inicial aprovada |
| --- | --- | --- |
| RSI (IFR) | `RSI(Periodo, Tipo)` | `RSI(14, 0)` (clássico) |
| Balança do Poder (BOP) | `BalanceOfPower(Media, Tipo)` | `BalanceOfPower(14, 0)` (média aritmética) |

O RSI opera na escala 0 a 100. O BOP opera na escala de -1 a +1. Ambos admitem zero. O RSI com tipo 0 é clássico e com tipo 1 é simples. O BOP admite ao menos os tipos de média 0 (aritmética), 1 (exponencial), 2 (Welles Wilder) e 3 (ponderada). A configuração da Balança do Poder indicada acima corresponde ao padrão documentado pela Nelogica.

O [manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf) indica disponibilidade das funções em todas as versões. A inicialização efetiva das médias recursivas, eventuais tipos adicionais de média, tratamento de candle sem amplitude e equivalência com as séries fechadas da interface dependem de conferência no Editor do Profit. A proposta é exigir histórico mínimo de `PeriodoRSI + 1` candles e `PeriodoBOP` candles para os pivôs elegíveis, preservando a inicialização nativa. O cálculo das séries segue a plataforma e os pares respeitam os limites do trecho válido de cada fonte.

Referências: [IFR nativo](https://ajuda.nelogica.com.br/hc/pt-br/articles/360040975932-IFR-%C3%8Dndice-de-For%C3%A7a-Relativa) e [Balança de Poder nativa](https://ajuda.nelogica.com.br/hc/pt-br/articles/11642427517595-Balan%C3%A7a-de-Poder). Context7 não retornou uma biblioteca correspondente à NTSL.

## Regra dos pivôs (decisão confirmada)

Compartilhar `PeriodoPivo`, `ToleranciaBarras`, `MaxBarrasEntrePivos` e `ModoComparacao` entre as três fontes. Cada oscilador deve formar seu próprio pivô confirmado dentro da tolerância do pivô de preço. A referência estrutural ou consecutiva, o pareamento de uso único, os empates e a latência seguem a especificação atual de CVD, aplicados por fonte. O sinal baixista exige máxima de preço mais alta e máximo do oscilador mais baixo. O sinal altista exige mínima de preço mais baixa e mínimo do oscilador mais alto.

Exemplo com `ToleranciaBarras(2)`: um topo do RSI no candle imediatamente posterior ao topo do preço pode ser associado a ele. O sinal torna-se disponível quando todos os possíveis candidatos dentro da tolerância estiverem confirmados.

## Direções dos sinais (decisão confirmada)

Detectar divergências regulares de alta e de baixa por padrão para cada fonte habilitada. Alterar o padrão do parâmetro global existente para `DetectarAltista(True)`. O operador poderá desligar os sinais de alta com esse parâmetro. A mudança afeta também o padrão do CVD, que antes detectava altistas somente mediante habilitação expressa.

## Apresentação (decisão confirmada)

| `ModoExibicao` | Destino | Conteúdo |
| ---: | --- | --- |
| 0 | Gráfico de preço | Divergências das fontes habilitadas |
| 1 | Painel CVD | CVD e suas divergências |
| 2 | Painel RSI | RSI e suas divergências |
| 3 | Painel BOP | BOP e suas divergências |

No gráfico de preço, utilizar vermelho para divergências de baixa e verde para alta. Quando duas ou mais fontes sinalizarem no mesmo pivô, identificar todas em um único rótulo por direção no candle de publicação (por exemplo, `RSI + BOP DIV BAIXA`). Desenhar uma linha por referência de preço distinta e evitar linhas sobrepostas quando os dois extremos forem idênticos. Nos painéis separados, usar as coordenadas e valores da série apresentada.

## Implementação aprovada

1. Consolidar os requisitos e a especificação, com entradas e saídas por candle.
2. Evoluir o algoritmo e a regressão local para as três fontes, confirmando sinais, combinações, escalas, referências e persistência após recarga.
3. Homologar a revisão no Profit Pro com os indicadores nativos no mesmo ativo, período e parametrização e verificar o comportamento no Replay.

O operador aprovou os parâmetros iniciais e autorizou implementar. A homologação em plataforma permanece necessária para concluir o aceite.

As duas primeiras etapas foram concluídas e validadas localmente na [tarefa 05](tasks/05-integrar-fontes-e-regressao.md). A [tarefa 06](tasks/06-homologar-fontes-no-profit.md) registra os casos pendentes no Profit Pro.
