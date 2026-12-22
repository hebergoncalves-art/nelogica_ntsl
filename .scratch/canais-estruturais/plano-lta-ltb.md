# Plano — LTA, LTB e canais em três escalas

## Objetivo

Dispor de um indicador no Profit Pro que identifica linhas de tendência de alta (LTA) e de baixa (LTB) a partir dos topos e fundos relevantes do preço, forma canais paralelos e oferece referências de 50% e projeções nas escalas primária, secundária e terciária.

## Requisitos solicitados

- Usar dois fundos relevantes para determinar uma LTA e dois topos relevantes para determinar uma LTB.
- Formar canais paralelos a partir das linhas de tendência.
- Permitir a exibição da linha de 50% dos canais.
- Permitir habilitar projeções de canal para cima e para baixo.
- Identificar as ondas primárias, secundárias e terciárias.
- Manter LTA e LTB independentes em cada escala e permitir exibi-las simultaneamente quando válidas. Cada uma das seis famílias de linhas possui seu próprio controle de visibilidade.
- Formar automaticamente o canal quando os dois pivôs de base relevantes estiverem confirmados. Para a LTA, usar o maior afastamento das máximas em relação à reta entre as âncoras. Para a LTB, usar o maior afastamento das mínimas abaixo da reta. Esse extremo determina a paralela, sem depender da confirmação de um terceiro pivô.
- Usar janelas simétricas independentes para confirmar os pivôs de cada escala no próprio período gráfico. Os valores iniciais de `N` são 20 para a primária, 10 para a secundária e 5 para a terciária. Cada um é configurável separadamente e corresponde a `N` candles anteriores e `N` posteriores ao candle candidato. A confirmação ocorre após o fechamento do último candle posterior.
- Reajustar a LTA com novos fundos ascendentes confirmados e a LTB com novos topos descendentes confirmados. Aplicar proteção por BOS e permitir reancoragem durante correções internas. Invalidar somente a família correspondente quando um candle fechar além do nível protegido. Um toque ou rompimento apenas por pavio preserva a estrutura.
- Manter a largura e os deslocamentos do centro e das projeções fixos enquanto as duas âncoras permanecerem vigentes. Recalcular a largura pelo intervalo do novo par de âncoras quando um reajuste estrutural for aceito.
- Configurar cada canal com visibilidade, 50% do canal, quantidade de projeções acima e abaixo (0 a 5 por lado), 50% das projeções, cor e espessura próprios. Iniciar canais e centros habilitados e quantidades de projeções zeradas.

## Ponto de partida no projeto

O indicador [Canais estruturais](../../src/indicadores/canais-estruturais.ntsl) já possui uma implementação V7 documentada no [PRD](prd.md) e na [especificação](spec.md). Ele calcula três escalas no período do gráfico, com janelas de pivôs configuráveis de 20, 10 e 5 candles, usa dois extremos estruturais para definir uma inclinação e um extremo oposto para calcular a largura do canal. Oferece 50% por escala e projeções acima e abaixo nas escalas primária e secundária.

Hoje o indicador exibe um canal vigente por escala e conserva o candidato à tendência contrária até uma mudança de caráter (CHoCH). A LTA ou LTB depende da formação de um canal válido. O desenho dos canais foi observado no Profit em versões anteriores. A [homologação visual da V7](tasks/02-validar-profit.md) continua pendente.

O Profit oferece desenho por `LineSegment`, utilizado na V7. As [notas oficiais de atualização da NTSL](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias) documentam esse recurso e indicam restrições de licença para acesso nativo a múltiplos períodos gráficos. A abordagem atual de três janelas de pivôs no gráfico é compatível com o objetivo de usar Profit Pro. Uma configuração com seis canais simultâneos, cinco projeções de cada lado e todos os centros pode exigir até 138 segmentos. A capacidade de renderização e a substituição dos desenhos precisam ser verificadas no Profit. O acesso ao PDF oficial do manual não foi possível nesta pesquisa.

## Arquitetura aprovada

- Aproveitar o motor estrutural e a regressão existentes.
- Disponibilizar seis controles de visibilidade, um por direção e escala, com opções independentes de 50% e quantidades de projeções acima e abaixo para as seis famílias, inclusive as terciárias.
- Tratar a linha de tendência como a reta que passa pelas duas âncoras relevantes. A alta exige fundos ascendentes e a baixa exige topos descendentes. Calcular a largura a partir do extremo de maior distância vertical entre as âncoras e publicar as paralelas assim que a segunda âncora estiver confirmada.
- Reconhecer como fundo relevante uma mínima inferior às mínimas dos demais candles da janela simétrica, e como topo relevante uma máxima superior às máximas dos demais candles. Usar as mesmas janelas para LTA e LTB da escala.
- Manter cálculos baseados em pivôs confirmados e o desenho atual extensível à direita. Conservar o estado das seis famílias independentemente da visibilidade.

### Reajuste e proteção estrutural

Na LTA, a primeira âncora é o fundo inicialmente protegido. Após a confirmação de um fundo ascendente, a proteção pode ser promovida para esse fundo por um BOS, caracterizado por um fechamento acima do topo estrutural de referência anterior à segunda âncora. Na LTB, aplicar a regra espelhada com topos descendentes e rompimento do fundo estrutural de referência. Aproveitar o comportamento de proteção por BOS da V7.

Renovar a reta com os dois fundos ascendentes ou os dois topos descendentes confirmados mais recentes. Se uma correção interna produzir um extremo confirmado entre a âncora recente e o nível protegido, reancorar a reta usando a âncora protegida e o novo extremo. Por exemplo, uma LTA formada nos fundos 100 e 110 pode ser reancorada em 100 e 106 se 100 ainda estiver protegido. A nova geometria precisa manter a inclinação coerente e a largura positiva.

O primeiro fechamento abaixo do fundo protegido retira a LTA correspondente. O primeiro fechamento acima do topo protegido retira a LTB correspondente. A estrutura invalidada depende de uma nova formação válida para voltar a ser exibida. As demais direções e escalas mantêm seus estados.

### Exemplo geométrico

Em uma sequência de alta, um fundo na barra 10 a 100 e outro na barra 30 a 110 definem a LTA com inclinação de 0,5 por barra. Um topo na barra 20 a 120 determina uma largura de 15 pontos. Na barra 30, os níveis resultantes são:

| Linha | Preço |
| --- | ---: |
| Borda externa da primeira projeção acima | 140 |
| 50% da projeção acima | 132,5 |
| Borda superior do canal | 125 |
| 50% do canal | 117,5 |
| LTA (borda inferior) | 110 |
| 50% da projeção abaixo | 102,5 |
| Borda externa da primeira projeção abaixo | 95 |

Todos os segmentos têm a inclinação da LTA. Para calcular a largura, avaliar `High(x) - LTA(x)` em todos os candles entre as âncoras e usar o maior valor positivo. Na baixa, a LTB define a borda superior e a largura é o maior valor positivo de `LTB(x) - Low(x)` no mesmo intervalo. A linha de 50% fica no ponto médio entre as duas bordas e as projeções são deslocadas por múltiplos dessa largura.

## Aprovação e implementação

Todas as decisões de planejamento foram aprovadas pelo usuário, que autorizou a implementação. O novo indicador [lta-ltb-canais.ntsl](../../src/indicadores/lta-ltb-canais.ntsl) aproveita a arquitetura de estados, a proteção por BOS, a quantização gráfica e o interpretador de regressão do projeto. O [PRD](../lta-ltb-canais/prd.md) e a [spec](../lta-ltb-canais/spec.md) consolidam os critérios implementáveis. A [regressão local](../lta-ltb-canais/tasks/01-motor-e-regressao.md) foi concluída, e a [homologação no Profit](../lta-ltb-canais/tasks/02-validar-profit.md) está pendente.

## Validação prevista

O planejamento deverá consolidar as regras por candle na especificação, os parâmetros no Profit e os cenários de formação, atualização, invalidação e projeção. A verificação incluirá regressão numérica do motor, compilação e inspeção de cada escala em histórico e Replay, inclusive paralelismo, 50%, projeções e remoção de desenhos obsoletos.
