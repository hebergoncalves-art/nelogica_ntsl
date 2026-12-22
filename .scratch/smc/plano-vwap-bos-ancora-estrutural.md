# Plano — VWAPs de BOS estrutural e de OB Swing de alta qualidade

## Objetivo

Fazer a VWAP de BOS do SMC acumular o preço ponderado por volume desde o extremo estrutural que deu origem à perna de rompimento, usando o gráfico de 60 minutos apresentado como primeiro caso. O usuário aprovou a escolha do extremo nos dois sentidos, independentemente da numeração do candle, e a publicação assim que o BOS for qualificado, inclusive em deslocamentos rápidos, sem repaint.

Além disso, o usuário solicitou uma opção independente para ancorar VWAPs nos OBs swing de alta qualidade. As duas famílias devem poder ser habilitadas separadamente ou em conjunto.

O usuário também solicitou que a forma atual de ancoragem da VWAP BOS permaneça selecionável. A mesma opção de VWAP BOS terá dois modos de origem, preservando o comportamento atual como padrão para compatibilidade com as configurações existentes.

## Leitura do gráfico

O candle marcado com o número 10 junto ao OB swing 5, na região de 162.773, antecede um deslocamento expressivo de alta com CHoCH interno. É um candidato à origem da perna de alta. Há outros candles numerados 10 no gráfico. A numeração parece reiniciar por sessão e não é produzida pelo código do SMC.

Ancorar no extremo incluiria os negócios anteriores ao rompimento na média ponderada, permitindo acompanhar o desenvolvimento integral da perna. A VWAP atual responde aos negócios desde o cruzamento do nível de BOS. A primeira leitura tende a incorporar mais histórico e a responder mais lentamente a novos candles; a segunda se concentra na aceitação do preço após a ruptura. A imagem permite discutir a adequação de cada referência, mas não contém as quantidades de cada candle necessárias para calcular a diferença nem comprovar superioridade operacional.

## Comportamento atual

- A VWAP BOS ciano muda de âncora em uma ruptura swing externa qualificada e classificada como BOS, desde o primeiro cruzamento por fechamento. BOS interno e CHoCH são inelegíveis. [Fonte](../../src/indicadores/smc.ntsl#L3494) · [Spec](spec.md#vwaps-ancoradas-em-eventos-estruturais).
- A VWAP Swing amarela acompanha a origem de cada pivô externo admitido. Uma VWAP de BOS ancorada no extremo poderia coincidir inicialmente com a VWAP Swing e divergir no próximo pivô que não gerar BOS.
- O parâmetro `PeriodoSwing(10)` corresponde à janela posterior de confirmação do pivô. O número exibido abaixo do candle não determina sua elegibilidade estrutural.
- Os acumulados de `HLC3 × Quantity` e `Quantity` já permitem calcular desde uma barra anterior à confirmação do evento. A publicação usa candles fechados e alterna plots quando a âncora é atualizada. [Fonte](../../src/indicadores/smc.ntsl#L7444).

## Origem estrutural aprovada

| Critério | Âncora atual | Âncora estrutural aprovada |
| --- | --- | --- |
| BOS de alta | Candle que fechou acima do topo rompido | Fundo da perna de alta que antecedeu o cruzamento |
| BOS de baixa | Candle que fechou abaixo do fundo rompido | Topo da perna de baixa que antecedeu o cruzamento |
| O que a média representa | Negócios desde o rompimento | Negócios desde a origem da perna |
| Momento de disponibilização | Publicação do BOS qualificado | Publicação do BOS qualificado |

Para BOS de alta, a origem será o fundo estrutural da perna que gerou o rompimento. Para BOS de baixa, será o topo estrutural da perna equivalente. A numeração fixa do candle não participa do critério. A origem é determinada pelo preço e pela relação com o nível rompido. O motor já identifica o pivô oposto no histórico estrutural e usa seu índice para a proteção de fluxo quando ele é posterior ao pivô rompido. [Fonte](../../src/indicadores/smc.ntsl#L3516).

## Confirmação da origem aprovada

Com `PeriodoSwing(10)`, um extremo pode estar visível no histórico de candles fechados antes de completar as dez barras necessárias à sua confirmação como pivô. Por exemplo, um fundo pode ser seguido de um BOS de alta na terceira barra posterior. A regra aprovada usa o extremo estrutural observado até o primeiro cruzamento por fechamento, congela a origem nesse instante e disponibiliza a VWAP quando o BOS for qualificado. O pivô pode completar sua confirmação posteriormente. Os pontos históricos já publicados são preservados.

## VWAP por Order Block swing de alta qualidade

- O SMC cria candidatos a OB swing em rompimentos externos de alta e baixa, incluindo BOS e CHoCH. A escolha da origem do OB usa extremos analisados com o filtro de volatilidade, entre o pivô rompido e o candle anterior à ruptura. [Fonte](../../src/indicadores/smc.ntsl#L1796) · [Spec](spec.md#order-blocks).
- Com o modelo de VWAP BOS atual, a linha ciano possui uma âncora ativa. O novo critério vincula essa âncora ao extremo real do BOS externo qualificado. O candle de origem pode coincidir com o candle de formação do OB swing correspondente.
- O usuário deseja uma segunda opção com uma VWAP independente para cada OB swing elegível de alta qualidade, ancorada no candle de origem daquele OB. OBs de compra e de venda são candidatos à qualificação.
- A indicação atual `Qualidade OB alta` identifica a direção compradora do OB. O módulo de qualidade registra evidências contínuas como corpo/ATR, corpo/amplitude, RVOL, ruptura associada, captura e porcentagem de mitigação, mas ainda precisa de um critério objetivo de classificação de qualidade. [Fonte](../../src/indicadores/smc.ntsl#L8703) · [Spec](spec.md#deslocamento-e-qualidade-de-pois).

### Controles propostos

| Controle | Efeito |
| --- | --- |
| `MostrarVWAPBOS(False)` | Habilita a VWAP BOS no modo selecionado. |
| `ModoAncoraVWAPBOS(0)` | `0`: primeiro candle de cruzamento por fechamento (comportamento atual); `1`: extremo estrutural que encerrou a estrutura anterior e originou o impulso. |
| `MostrarVWAPOBSwingQualidade(False)` | Habilita as VWAPs dos OBs swing elegíveis de alta qualidade, independentemente da VWAP BOS. |

O padrão `MostrarVWAPOBSwingQualidade=False` desativa as linhas de VWAP dos OBs. `MostrarBlocosSwing` continua controlando a exibição das caixas de OB, `MostrarQualidadePOI` a legenda de qualidade e `MostrarVWAPBOS` a VWAP de BOS. Ao usar `True`, cada OB swing ativo que cumpra o filtro de qualidade ganha sua própria linha ancorada. As duas configurações de VWAP são independentes, inclusive quando habilitadas juntas.

### Critério inicial de alta qualidade aprovado

Recomenda-se utilizar os indicadores de evidência do módulo existente. Os seguintes valores são propostas iniciais ajustáveis que precisam de calibração e validação em Replay, considerando ativo e período.

- OB swing válido associado a um BOS ou CHoCH externo qualificado na mesma direção.
- Corpo do candle de impulso de pelo menos 1,0 ATR anterior ao impulso e de pelo menos 65% da amplitude do candle.
- Pelo menos uma evidência adicional já conhecida na qualificação, RVOL do impulso de 1,20× ou mais ou captura de liquidez no lado oposto associada ao movimento.

Na imagem, um OB apresenta 1,34 ATR, corpo de 82% e RVOL de 0,96×, com o texto `sem quebra associada` e `sem captura`. Teria evidência de deslocamento suficiente, mas ainda faltariam as demais evidências requeridas por este critério inicial. A origem de cada VWAP será o candle do OB e a linha será publicada quando a elegibilidade estiver confirmada. A linha acompanha o OB durante mitigações parciais e termina na publicação da sua remoção pelo motor. A seleção considera até `QuantidadeBlocosSwing` OBs qualificados ativos mais recentes (1–20), incluindo ambos os sentidos.

### Viabilidade técnica

- Reutilizar os acumulados de VWAP e manter uma base por identidade de OB swing. A elegibilidade e a exibição das novas linhas devem funcionar com a legenda de qualidade desabilitada.
- Revisar a associação entre OB e ruptura qualificada antes de adotá-la como filtro obrigatório. Atualmente a referência da ruptura guarda o candle de confirmação do pivô, enquanto a referência do OB guarda o candle de origem do pivô. Comparar esses índices diretamente pode perder a associação. [Referência da ruptura](../../src/indicadores/smc.ntsl#L3354) · [Origem do OB](../../src/indicadores/smc.ntsl#L1984) · [Associação de qualidade](../../src/indicadores/smc.ntsl#L4129).
- Associar as linhas à identidade do OB conforme o ciclo de vida definido, em vez de alterar os acumulados conforme a posição visual do bloco. Usar até vinte pares de plots e homologar sua renderização no Profit Pro.

## Validação prevista

- Conferir nos dois sentidos a origem da âncora, a hora do cruzamento e a hora de publicação do BOS externo qualificado.
- Conferir no Replay que os valores históricos já publicados permanecem iguais e que o primeiro valor da nova VWAP inclui todos os candles desde a origem selecionada.
- Verificar BOS com confirmação atrasada, BOS consecutivos com a mesma origem, ausência de pivô oposto confirmado e persistência entre sessões.
- Conferir paridade integral quando `ModoAncoraVWAPBOS=0` estiver selecionado e nos demais componentes do SMC.
- Conferir as duas famílias ligadas separadamente e em conjunto, OBs compradores e vendedores elegíveis, múltiplos OBs simultâneos, tratamento de dados indisponíveis e interrupção das linhas conforme o ciclo de vida aprovado dos blocos.
- Comparar as duas referências no gráfico de 60 minutos em movimentos de alta e baixa usando os mesmos candles, quantidades e horizonte de observação. Medir a distância ao preço, os retestes e a reação após os retestes segundo critérios definidos previamente. Validar separadamente a compilação e o Replay no Profit Pro.

## Aprovação e execução

O usuário aprovou as duas famílias, os dois modos de âncora BOS e os critérios de qualidade e autorizou a implementação sem repaint. A seleção estrutural usará o menor Low para alta ou o maior High para baixa, depois da origem do pivô rompido e até o primeiro candle de cruzamento, inclusive. No empate, o primeiro extremo prevalece. Os acumulados só serão exibidos na publicação da ruptura qualificada. Os OBs terão os limiares ajustáveis e conservarão os valores publicados anteriormente.

As entregas e os critérios executáveis estão registrados no [PRD](prd.md), na [spec](spec.md) e nas tarefas [26](tasks/26-vwap-bos-estrutural-ob-qualificado.md) e [27](tasks/27-validar-vwap-estrutural-profit.md).

A implementação local foi concluída e os 122 cenários de regressão passaram. A revisão aguarda compilação e Replay no Profit Pro conforme a tarefa 27.

## Ajuste após a conferência no gráfico de 60 minutos

O usuário informou que habilitou o modo de origem estrutural do BOS e a VWAP Swing, mas esperava ver uma linha por OB swing. A VWAP Swing acompanha o último pivô externo admitido. A VWAP por OB qualificado era uma opção distinta e aplicava os filtros objetivos aprovados. Para atender à nova solicitação, acrescentar `MostrarVWAPTodosOBSwing(False)` com a mesma base ponderada e o ciclo de vida dos OBs ativos, limitada por `QuantidadeBlocosSwing`. O modo todos terá precedência sobre o filtro de qualidade quando os dois estiverem ligados.

A âncora BOS do modo 1 continua sendo determinada pelos preços de toda a perna anterior ao cruzamento, com desenho a partir da confirmação causal. Na imagem também há CHoCH e BOS internos, que seguem regras próprias. O ponto de origem anterior à publicação não aparece como segmento retroativo no histórico.

O modo todos foi implementado e a nova revisão passou nos 124 cenários de regressão. A homologação do gráfico de 60 minutos deve usar o fonte da revisão registrada na tarefa [28](tasks/28-vwap-todos-ob-swing.md).

## Traçado visual completo após confirmação

O usuário pediu a curva desde a origem de cada OB Swing após a confirmação. A [sonda](tasks/29-validar-tracado-vwap-origem.md) mostrou a limitação das chamadas de desenho em laço no Profit e confirmou três chamadas fixas. A [implementação](tasks/30-implementar-tracado-vwap-origem.md) usa 400 chamadas fixas e a opção `DesenharVWAPOBDesdeOrigem(True)` para reconstruir a parte anterior à publicação, mantendo a VWAP operacional causal.

O orçamento é dividido pela quantidade configurada de OBs, com amostragem visual uniforme e endpoints exatos quando o intervalo ultrapassar a cota. Os 126 cenários locais passaram; compilação da nova revisão e homologação de capacidade e permanência dos objetos gráficos seguem pendentes no Profit.

## VWAPs somente de OBs ativos

Após a conferência gráfica, o usuário escolheu exibir exclusivamente as curvas dos OBs Swing ativos, desde a origem ao candle atual, removendo-as integralmente após invalidação. A [tarefa 31](tasks/31-vwap-ob-somente-ativos.md) substituiu os plots históricos de OB pelo desenho integral dos objetos ativos, com malha de amostragem estável nos intervalos longos. Os pontos de VWAP calculados permanecem causais. A nova revisão passou nos 127 cenários de regressão; a verificação da remoção visual no Profit está pendente.

Em nova conferência de 1 minuto, o usuário pediu correspondência exata com as caixas Swing exibidas. A [tarefa 32](tasks/32-sincronizar-vwap-ob-visiveis.md) vincula o modo todos à mesma lista confirmada de OBs Swing utilizada pelas caixas. Cada curva recebe o índice visual do bloco correspondente e o orçamento inicial de `MaxSegmentosVWAPOB(60)` distribui a quantidade de segmentos pelas curvas. Os 128 cenários locais passaram, incluindo as cinco caixas e suas cinco VWAPs em OHLC nativo. A renderização na versão instalada do Profit ainda precisa ser conferida.

## Referências

- [VWAP ancorado no Profit — Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/28705539891099-VWAP-Ancorado)
- [Anchored VWAP — TradingView](https://www.tradingview.com/support/solutions/43000669764-anchored-vwap-drawing-tool/)
- [Spec e regressão das VWAPs atuais](spec.md#vwaps-ancoradas-em-eventos-estruturais) · [Validação no Profit](tasks/16-validar-vwaps-ancoradas-profit.md)
