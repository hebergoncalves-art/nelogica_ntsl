# PRD — Canais estruturais ICT/SMC

## Objetivo

Criar um indicador NTSL para identificar e acompanhar automaticamente três escalas de canais no gráfico do Profit Pro, com referências de equilíbrio (50%) e projeções de preço.

## Requisitos estabelecidos

- Exibir canais primário, secundário e terciário, cada um com uma opção própria de visibilidade.
- Calcular as três escalas no mesmo período gráfico, com janelas de detecção de pivôs independentes e configuráveis. Cada escala mantém suas próprias referências estruturais.
- Suportar gráficos temporais do Profit Pro, incluindo intradiários em minutos e diário.
- Formar e atualizar os canais somente a partir de pivôs estruturais confirmados pela janela da escala correspondente.
- Usar canais de tendência inclinados, com limites superior e inferior paralelos.
- No canal de alta, dois fundos ascendentes determinam a inclinação da linha inferior; um topo determina a posição da paralela superior. Na baixa, dois topos descendentes formam a linha superior e um fundo determina a posição da paralela inferior.
- A confirmação de três pivôs alternados é suficiente para formar o primeiro canal: fundo, topo e fundo mais alto para a alta; topo, fundo e topo mais baixo para a baixa. O pivô intermediário ancora o limite oposto.
- Quando um novo fundo ascendente é confirmado, recalcular a inclinação do canal de alta usando os dois fundos ascendentes mais recentes. Aplicar o espelhamento aos topos descendentes na baixa.
- Invalidar o canal de alta quando um candle fechado romper abaixo do último fundo estrutural protegido (CHoCH). Invalidar o de baixa quando um candle fechado romper acima do último topo protegido. Uma penetração por pavio ou um fechamento exatamente no nível protegido não invalida.
- Após o CHoCH, aproveitar os pivôs já confirmados se formarem um canal válido na direção contrária. Caso contrário, aguardar uma formação válida.
- Oferecer uma opção independente para exibir a linha de 50% de cada canal.
- Em um canal de alta, quando surgir um novo topo superior ao topo que define o canal atual, substituir essa referência e atualizar o desenho e a linha de 50%. Na baixa, aplicar a atualização espelhada para um novo fundo inferior.
- Oferecer projeções para cima e para baixo dos canais primário, secundário e terciário.
- Cada projeção replica integralmente a geometria do canal ativo, deslocada verticalmente por sua largura na direção da projeção. Preservar o paralelismo, a largura e a opção de linha de 50%.
- Cada escala com projeções possui quantidades independentes para cima e para baixo. A quantidade zero desabilita aquela direção.
- Exibir somente o canal atual de cada escala e suas projeções habilitadas. Substituir o desenho anterior na atualização e remover toda a família de linhas da escala na invalidação.

## Critérios de aceitação iniciais

- Cada canal habilitado aparece no gráfico quando sua estrutura estiver definida.
- Alterar a janela de pivôs de uma escala altera apenas a estrutura calculada nessa escala.
- Os limites do canal são paralelos. Quando habilitada, a linha de 50% fica equidistante entre os limites no mesmo candle.
- Na alta, a linha inferior passa pelos dois fundos ascendentes que definem o canal. Na baixa, a linha superior passa pelos dois topos descendentes que definem o canal. O limite oposto passa pelo extremo de referência.
- Com três pivôs alternados que satisfaçam a formação, o canal aparece após a confirmação do terceiro pivô, desde que a largura seja positiva.
- Com fundos confirmados em 100, 110 e 115, depois da confirmação do terceiro fundo a linha inferior do canal passa pelos fundos em 110 e 115. Conferir a condição espelhada com três topos descendentes.
- A opção de 50% exibe ou oculta a linha de equilíbrio correspondente.
- Um novo topo elegível e superior ao topo vigente atualiza o canal de alta. Um novo fundo elegível e inferior ao fundo vigente atualiza o canal de baixa.
- Um extremo ainda não confirmado pela janela de pivôs preserva o canal vigente.
- Uma quebra da borda inclinada que conserva o nível protegido não invalida o canal. O primeiro fechamento além do nível protegido invalida a estrutura e suas projeções.
- No CHoCH, se já houver uma formação de três pivôs contrária e válida, exibir o novo canal sem aguardar três pivôs adicionais. Sem candidato válido, ocultar a escala até uma nova formação.
- Os controles de projeção permitem visualizar as extensões para cima e para baixo dos três canais.
- Para um candle em que o limite inferior do canal é 100 e o superior é 110, a primeira réplica acima ocupa o intervalo de 110 a 120, com 50% em 115. A primeira abaixo ocupa o intervalo de 90 a 100, com 50% em 95. Todas mantêm a inclinação do canal original.
- Com duas projeções superiores e uma inferior, são desenhadas três réplicas além do canal de origem. Ajustar a quantidade de uma direção ou escala preserva as quantidades das demais.
- Confirmar visualmente que os segmentos anteriores desaparecem após a alteração de uma âncora ou após a invalidação, inclusive após recarregar o indicador.
- Conferir a ancoragem dos segmentos em gráfico intradiário temporal e em gráfico diário, inclusive quando as âncoras compreendem sessões diferentes.
- O fonte compila como Estratégia de Indicadores e os casos acordados são conferidos no gráfico histórico do Profit Pro.

## Projeto técnico aprovado

### Parâmetros

| Entrada | Primário | Secundário | Terciário |
| --- | --- | --- | --- |
| Janela de pivôs (candles) | 20 | 10 | 5 |
| Exibir canal | Sim | Sim | Sim |
| Exibir 50% do canal | Sim | Sim | Sim |
| Quantidade de projeções superiores | 0 | 0 | 0 |
| Quantidade de projeções inferiores | 0 | 0 | 0 |
| Exibir 50% das projeções | Sim | Sim | Sim |
| Cor configurável | Azul | Laranja | Magenta |
| Espessura dos limites | 3 | 2 | 1 |

Os valores são iniciais e podem ser configurados no Profit. Limitar a primeira versão a 0–5 projeções por lado e por escala, com capacidade a ampliar se a validação gráfica permitir. A opção de 50% das projeções atua independentemente da linha central do canal original. Utilizar linhas centrais tracejadas e projeções visualmente distintas dos limites originais. Ocultar a família inteira de linhas quando o canal estiver desabilitado.

Na revisão V5, o parâmetro geral `ProtecaoPorBOS` começa ligado. Essa opção distingue o último pivô geométrico do nível estrutural protegido, de forma a preservar o canal durante uma correção interna ainda válida. Desligá-la retorna à proteção imediata do último pivô que define a inclinação.

### Motor estrutural

- Reaproveitar a regra de pivôs do indicador SMC local, com janela própria em cada escala, extremos estritos, alternância de topo e fundo, prioridade do topo se ambos qualificarem no mesmo candle e publicação após a confirmação em candles fechados. A primeira avaliação do candle seguinte publica o estado confirmado.
- Preservar o sentido ativo até seu CHoCH, mesmo se uma formação candidata contrária surgir antes da ruptura. Manter os candidatos estruturais ainda válidos para permitir a inversão após o rompimento.
- Na alta, aceitar um fundo novo estritamente maior que o último fundo geométrico para renovar a inclinação. Um fundo igual ou inferior, sem fechamento além do protegido, conserva os dois fundos do canal. Atualizar o topo de referência apenas quando outro topo confirmado superar seu preço. Aplicar as regras espelhadas na baixa.
- Com proteção por BOS, inicialmente proteger a primeira âncora. Promover a segunda âncora ao nível protegido somente quando houver fechamento além do extremo estrutural oposto a favor da tendência, inclusive durante a janela de confirmação do pivô. Uma âncora que tenha sido rompida por fechamento antes do BOS deixa de ser elegível para promoção.
- No modo de proteção por BOS, um fundo confirmado abaixo da última âncora geométrica e acima do fundo protegido constitui uma correção interna. Recalcular a linha inferior entre o fundo protegido e o novo fundo confirmado, preservando a referência superior. Aplicar a regra espelhada aos topos de um canal de baixa.
- Antes de renovar as âncoras de um canal a partir dos pivôs confirmados no candle, verificar a invalidação por fechamento contra o nível protegido vigente. Na inversão, utilizar apenas candidato contrário que ainda não tenha sido invalidado. A formação que já perdeu a validade precisa de novas evidências estruturais para voltar a aparecer.
- Exigir preços válidos, âncoras em candles distintos, inclinação coerente com o sentido e largura estritamente positiva. Não publicar uma geometria inválida. Na renovação, preservar o último desenho válido enquanto a estrutura estiver protegida.
- Reconstruir os estados a partir das mesmas barras fechadas de forma determinística em carga, atualização e Replay. Conservar estruturas entre sessões e calcular sem depender do estado de visibilidade.

### Geometria

Usar o índice do candle como coordenada horizontal `x`. Na alta, a linha inferior `L(x)` passa pelos dois fundos e sua inclinação é `m = (p2 - p1) / (x2 - x1)`. Com o topo de referência `T` no candle `xt`, a largura vertical é `W = T - L(xt)` e o limite superior é `U(x) = L(x) + W`. Na baixa, calcular a linha superior pelos dois topos e a largura pelo fundo de referência, com a linha inferior igual a `U(x) - W`.

A linha de 50% vale `(U(x) + L(x)) / 2`. Para a projeção de ordem `k`, deslocar todos os preços do canal por `+k × W` acima ou `-k × W` abaixo. Bordas coincidentes entre réplicas vizinhas podem compartilhar uma única linha.

Para o desenho no Profit, alinhar a borda estrutural, a largura e a variação de preço entre as duas coordenadas ao incremento mínimo do ativo. Aplicar a mesma variação quantizada aos limites, centros e projeções. A largura exibida pode diferir da largura matemática por arredondamento ao tick. As regras estruturais continuam usando os preços originais.

| Evento | Âncoras ou extremo | Resultado esperado |
| --- | --- | --- |
| Formação de alta | F1 na barra 10 a 100, T1 na 20 a 120, F2 na 30 a 110 | Inclinação 0,5 por barra e largura 15. Na barra 30, limites 110 e 125, com 50% em 117,5. |
| Novo topo confirmado | T2 na barra 40 a 136 | A inclinação permanece 0,5 e a largura é 21. Na barra 40, os limites são 115 e 136, com 50% em 125,5. |
| Novo fundo confirmado | F3 na barra 50 a 118 | A linha inferior passa por F2 e F3, com inclinação 0,4. O topo T2 continua como referência superior, resultando em largura 22. |
| Correção sem CHoCH | Pavio abaixo de 118 e fechamento igual ou acima de 118 | Preservar o canal vigente. |
| CHoCH | Fechamento abaixo do nível protegido (118 no modo imediato ou após BOS a favor da alta para a âncora F3) | Retirar o canal de alta e procurar uma formação de baixa já válida. |

### Desenho e compatibilidade

Avaliar `LineSegment` com os preços calculados nas mesmas duas coordenadas de data e hora reais das barras, utilizando a origem mais antiga entre os três pivôs ativos e a outra âncora posterior distinta. Estender à direita e manter os limites, centros e projeções paralelos. Em gráfico diário, utilizar a identificação por data da barra.

Executar primeiro uma sonda gráfica com chamadas independentes no último candle. A assinatura documentada de `LineSegment` não estabelece um limite de instâncias nem oferece identificador para excluir um segmento específico. O SMC local encontrou comportamento de sobrescrita em chamadas de `HorizontalLineCustom` em laço. A implementação proposta usa posições de chamada independentes em vez de presumir que um laço renderiza múltiplos segmentos. Confirmar a remoção do desenho anterior, o paralelismo entre sessões e a quantidade de projeções na versão instalada do Profit antes de aceitar a solução gráfica. Se essa abordagem falhar, testar outra disposição de chamadas e relatar a limitação caso ainda comprometa a exibição exclusiva de canais ativos.

## Plano de implementação e validação

1. Consolidar a especificação por candle e os casos de teste em `spec.md`. Dividir o trabalho em tarefas locais com critérios de aceitação e dependências.
2. Preparar uma verificação de desenho ativo, extrapolação e várias linhas no Profit, usando o próprio indicador com configuração reduzida. Confirmar alternância de quantidade 0, 2, 1 e 0.
3. Desenvolver o motor de pivôs e canais independentes, incluindo a formação, renovação de âncoras, invalidação, inversão e cálculo das projeções. Conferir os cenários numéricos, suas versões espelhadas e a reprodução do estado por meio das chamadas de desenho.
4. Integrar os parâmetros e a apresentação no indicador `src/indicadores/canais-estruturais.ntsl`, com a abordagem gráfica proposta. Executar `./scripts/verificar-indicador.ps1 -Indicador canais-estruturais` para verificar a estrutura e registrar a revisão.
5. Compilar como Estratégia de Indicadores no Profit Pro e conferir os critérios em histórico e Replay, com gráfico intradiário temporal e diário. Registrar versão, ativo, período, parâmetros, resultados esperados e observados. Revalidar qualquer alteração do fonte.

## Referências

- [Especificação do SMC existente](../smc/spec.md), referência local para pivôs, estrutura interna e swing.
- [Manual NTSL da Nelogica](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf), referência para validação da viabilidade gráfica e da sintaxe.
- A Nelogica documenta a função `LineSegment`, que permite desenhar segmentos com dois pontos e extrapolação à direita. A compatibilidade com a versão instalada do Profit deverá ser conferida na validação. As notas da beta 5.5.5.122 registram que o acesso nativo a múltiplos períodos gráficos em indicadores personalizados depende da licença Ultra ou Automação 2. O cálculo de três escalas de pivôs no período do próprio gráfico é uma alternativa para o Profit Pro. [Notas de atualização NTSL](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias).
- [Validação de Order Blocks no SMC](../smc/tasks/04-order-blocks.md), precedente local de chamadas independentes para linhas. [Discussão sobre desenho em laço na comunidade Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/24126139135771-HorizintalLine-Custom-em-for-loop).

## Implementação

[Especificação](spec.md) · [Regressão local concluída](tasks/01-motor-canais.md) · [Homologação no Profit](tasks/02-validar-profit.md)
