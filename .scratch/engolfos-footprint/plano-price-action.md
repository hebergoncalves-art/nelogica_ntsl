# Evolução dos sinais de candle com Price Action

> Plano histórico da primeira evolução. A revisão posterior do operador selecionou sete classes, restringiu TRI e DPD a cinco minutos e inverteu a direção do Drible. Consulte a [especificação vigente](spec.md) e a [tarefa de revisão](tasks/07-selecionar-sinais.md).

O operador deve conseguir reconhecer no gráfico do Profit Pro o tipo de gatilho e sua direção, combinar leitura de preço com fluxo e distinguir os padrões de continuação dos de rejeição. A regra de coloração Hebim/Engolfos no Footprint é a referência desta análise.

## Escopo estabelecido

- Incluir os seis gatilhos de Price Action na primeira versão, sendo eles Drible da Vaca, Liquidity Grab, Engolfo de corpo, Pin Bar, Inside Bar rompido e Candle de deslocamento.
- Diferenciar as classes de sinal pela cor em compra e venda.
- Entregar a evolução como uma **Regra de Coloração** do Profit Pro aplicada diretamente ao gráfico de candles, sobre o fonte e a documentação locais existentes.
- Usar o **modo híbrido**. Os sinais de Price Action são independentes e recebem indicação adicional de confluência com o fluxo quando compatível.
- Usar cores por família e rótulos abreviados para identificar a classe individual. Acrescentar `+` ao rótulo quando houver confluência.
- Ajuste posterior aprovado pelo operador. Incluir `Habilitar<Classe>` com `True` ou `False` para cada sinal, controlando seus dois lados e sua participação na seleção, confluência por classe e conflito.

## Diagnóstico da regra atual

O [fonte](../../src/indicadores/engolfos-footprint.ntsl) possui oito classes. A função `CorDoSinal` recebe o parâmetro de cada classe, mas sempre retorna `RGB(49, 214, 92)` na compra ou `RGB(240, 82, 82)` na venda, exceto quando o parâmetro é `-2`. Consequentemente, o operador vê a direção sem identificar a classe na cor. A [especificação vigente](spec.md) prevê esse comportamento.

| Classe atual | Informação que fornece |
| --- | --- |
| Divergência após dois deltas | Divergência entre o corpo do terceiro candle e seu delta, após dois deltas no outro sentido da agressão atual. |
| Spread após divergência | Continuidade do delta com fechamento além do extremo do candle divergente anterior. |
| Delta após divergência | Inversão e engolfo do delta com confirmação por volume ou spread. |
| Engolfo triplo | Convergência de engolfo de delta, spread e volume. |
| Delta + spread | Inversão de delta e engolfo de spread. |
| Delta + volume | Inversão de delta e aumento de quantidade. |
| Reteste de rompimento | Recuperação de um nível rompido, com o filtro de fluxo existente. |
| Divergência de delta acumulado | Divergência entre o preço e o acumulado em dois pivôs confirmados. |

A regra trabalha em candles intradiários de minutos, confirma no candle fechado e usa precedência para selecionar uma única cor. O [exportador de alarme](../../scripts/exportar-alarme-hebim-profit.ps1) usa essa mesma cor e depende de trechos precisos do fonte. Os dois consumidores da classificação precisam ser verificados após a alteração.

## Gatilhos da primeira versão

Os seis gatilhos fazem parte da primeira versão. As regras e os limites quantitativos abaixo são propostas para a especificação e devem ser verificados em histórico e replay.

| Gatilho | Categoria | Confirmação sugerida de compra (espelhar na venda) |
| --- | --- | --- |
| Drible da Vaca (DV) | Continuação | Quatro candles de alta com corpos sucessivos sem sobreposição, seguidos de um quinto candle de baixa. Dois modos configuráveis. O clássico marca o quinto fechado, disponível na abertura do sexto. O confirmado aguarda fechamento acima da máxima do quinto. |
| Liquidity Grab (LG) | Rejeição | Mínima ultrapassa em pelo menos um tick um fundo conhecido e ainda disponível, com recuperação por fechamento no mesmo candle. Usar referências causais e a semântica do SMC local. |
| Engolfo de corpo (EC) | Rejeição | Candle de baixa seguido de um candle de alta cujo corpo engloba o anterior, com ao menos uma desigualdade estrita. |
| Pin bar (PB) | Rejeição | Pavio inferior de pelo menos 60% da faixa, corpo de até 30% e pavio superior de até 20%, preferencialmente junto de um fundo de referência. Amplitude positiva. |
| Inside bar rompido (IB) | Rompimento | Candle inteiramente contido no candle mãe e confirmação posterior acima da máxima da mãe. Definir prazo de validade e cancelar a condição ambígua de rompimento dos dois extremos. |
| Candle de deslocamento (DIS) | Rompimento | Corpo de pelo menos 70% da faixa, amplitude de pelo menos 1,5 vez a média das amplitudes anteriores, fechamento acima da referência de preço. |

Na interpretação pesquisada do Drible da Vaca atribuída ao Stormer, o quinto candle é a correção e a entrada clássica ocorre na abertura do sexto. Usar igualdade entre os extremos de corpos como contato sem sobreposição e excluir dojis. Exemplo de corpos de compra em abertura/fechamento `100/105, 105/110, 110/115, 115/120, 120/117`. O operador escolheu disponibilizar também a adaptação confirmada pelo rompimento do quinto. [Material de leitura de barras](https://es.slideshare.net/slideshow/mastering-bar-and-candle-reading-for-market-analysis-and-trading/288705023) (reprodução pública, publicação oficial ainda por verificar) e [vídeo educacional](https://www.youtube.com/watch?v=ERlh7PL3NcU).

No modo clássico, o sinal e a confluência usam os dados disponíveis ao fechamento do quinto. No modo confirmado, guardar os extremos do quinto e avaliar os candles seguintes, publicando na barra da confirmação. Propor prazo de até três candles consecutivos e invalidar por fechamento contrário além do outro extremo, para especificação. O padrão clássico é o modo inicial proposto.

O projeto já define LG, Sweep e Stop Hunt em [SMC](../smc/SPEC_evolucao.md). LG recupera no candle da primeira penetração, Sweep recupera no candle seguinte e Stop Hunt recupera em uma janela posterior. A implementação de LG pode aproveitar os pivôs locais do próprio Hebim. A recuperação no nível é válida com buffer zero conforme o contrato local. Excluir gaps completos e capturas bilaterais ambíguas.

Referências de padrões de corpo, rejeição e rompimento para a etapa de especificação: [Fidelity — Chart Patterns](https://www.fidelity.com/bin-public/060_www_fidelity_com/documents/learning-center/Idenitfying-Chart-Patterns.pdf#page=38), [IG — Price action](https://www.ig.com/uk/learn/trading/price-action-strategy-a-complete-guide-for-traders) e [IG — Breakouts and fakeouts](https://www.ig.com/en-ch/ig-academy/the-basics-of-technical-analysis/breakouts-and-fakeouts).

## Paleta e identificação visual

Usar os pares de cores por família selecionados pelo operador, com a compra geralmente em tons frios e a venda em tons quentes. Manter verde e vermelho fortes para o engolfo triplo. Os tons abaixo são os valores iniciais propostos para gráfico escuro e devem ser conferidos no Profit.

| Família | Compra | Venda | Classes |
| --- | --- | --- | --- |
| Engolfo triplo | Verde `#31D65C` | Vermelho `#F05252` | Triplo (`TRI`) |
| Engolfo duplo | Azul `#39BDF8` | Laranja `#F59E42` | Delta + spread (`DES`), delta + volume (`DVO`) |
| Pós-divergência | Lilás `#B5A1FF` | Magenta `#E66AB6` | Delta (`DPD`) e spread (`SPD`) após divergência |
| Divergência | Turquesa `#53D8C4` | Rosa `#F896B7` | Dois deltas (`D2`), delta acumulado (`CVD`) |
| Continuação | Azul Royal `#7398FF` | Dourado `#EACB58` | Reteste (`RET`), DV |
| Rejeição | Ciano `#6FE8FF` | Coral `#FF7966` | LG, EC, PB |
| Rompimento | Verde menta `#A7E8B0` | Âmbar `#DFAE64` | IB, DIS |
| Conflito | Cinza `#A1A1AA` | Cinza `#A1A1AA` | Sinais de direções opostas |

Proposta de configuração por classe e lado. `-1` usa a paleta padrão, `-2` desativa a classe e valores de cor válidos maiores ou iguais a zero permitem personalização. Os oito parâmetros existentes por lado dão suporte à alteração. Usar um rótulo por candle sinalizado, abaixo na compra e acima na venda, com opção de ocultar os rótulos direcionais. O rótulo `CONFLITO` permanece explícito quando a cor de conflito for publicada.

A entrega usa `PaintBar` no gráfico principal. Verificar a renderização de `PlotText` na própria Regra de Coloração e sua compatibilidade com a versão do Profit, pois a documentação exemplifica o uso conjunto das duas funções, mas a homologação do tipo específico ainda é necessária. A coloração é a saída principal. [Regras de Coloração da Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407284467227-Regras-de-Colora%C3%A7%C3%A3o) · [Manual NTSL, seções 19.18, 19.22 e 19.25](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=224).

## Proposta de arquitetura

- Detectar os padrões de OHLC com suas próprias condições e reutilizar a validação de candles, a referência de pivôs e as médias disponíveis de fluxo quando aplicáveis.
- Registrar classe, lado e elegibilidade de cada sinal antes de resolver precedência e cor. Isso permite distinguir sinais do mesmo lado e identificar confluências sem duplicar a lógica de publicação.
- Preservar a precedência relativa das oito classes atuais entre candidatos de mesmo lado. Resolver a prioridade entre os padrões de Price Action e a desativação de uma classe vencedora pela política explícita de classificação.
- Usar exclusivamente referências já confirmadas e publicar no candle de confirmação. Aplicar as verificações de histórico necessário, OHLC, sequência sem lacunas e sessão. Os filtros de agressão devem respeitar a disponibilidade dos dados.
- Publicar a cor, o rótulo e a elegibilidade de alarme a partir da mesma classificação por candle. Preservar a compatibilidade do exportador de alarme existente separando a saída visual da elegibilidade do alerta. Uma cor cinza válida não pode acionar `Alert` por engano.

## Comportamento híbrido

A detecção de Price Action independe da disponibilidade de agressão. Um gatilho de preço permanece visível mesmo quando não há confirmação de fluxo. A confluência deve ser uma informação adicional do sinal, disponível quando houver evidência de fluxo compatível com sua direção.

Exemplos da confirmação ampliada escolhida pelo operador.

| Preço | Fluxo | Resultado sugerido |
| --- | --- | --- |
| LG comprador | Engolfo triplo comprador na mesma confirmação | LG com confluência. |
| LG comprador | Nenhuma classe coincidente, delta comprador acima da média e quantidade maior que a anterior | LG com confluência. |
| LG comprador | Sem classe de fluxo compatível ou dado indisponível | LG simples. |
| LG comprador | Delta comprador acima da média sem expansão da quantidade e sem classe coincidente | LG simples. |
| Sem padrão de preço | Engolfo triplo comprador | Engolfo triplo, conforme a regra existente. |
| LG comprador | Classe de fluxo vendedora | Candle cinza rotulado `CONFLITO`, sem alarme direcional. |

**Confirmação ampliada.** Qualificar a confluência se ocorrer uma das oito classes atuais na mesma barra e direção do gatilho ou se ocorrer delta direcional acima da média do próprio lado junto de expansão da quantidade em relação ao candle imediatamente anterior. A alternativa de delta e quantidade aproveita os cálculos atuais e só pode qualificar quando seus dados e referências estiverem disponíveis. A pintura e o alarme devem publicar o resultado da mesma decisão.

**Conflito.** Quando sinais classificados e habilitados coincidirem em direções opostas, pintar o candle de cinza, exibir `CONFLITO` e suprimir o alarme direcional. Essa decisão prevalece sobre a classificação direcional e a confluência. Delta contrário isolado, sem classe de sinal oposta, não configura por si só um conflito entre sinais. Incluir no aceite os casos de oposição entre fluxo e Price Action e entre duas classes de cada grupo.

Para coincidências de mesmo lado, exibir o padrão prioritário de Price Action com indicação `+` de confluência, quando qualificada. Na ausência de Price Action, usar a prioridade das classes atuais. Entre padrões de preço coincidentes, a prioridade proposta para aprovação é LG, DV, IB, DIS, EC e PB, favorecendo padrões com referência estrutural ou sequência específica sobre os de morfologia simples. Calcular separadamente cada detector e resolver a saída uma única vez. Preservar a semântica da classe de fluxo vencedora desativada quando só houver fluxo, sem selecionar automaticamente a classe de fluxo seguinte. Em qualquer conflito ou confluência, considerar somente classes ativas. Detalhar essa interação nos casos de aceite antes de implementar.

## Entregas de implementação propostas

1. Consolidar as regras de cada padrão, parâmetros, cores, precedência e exemplos positivos e negativos no PRD e na especificação vigentes.
2. Definir tarefas e resultados esperados antes da alteração do NTSL. Cobrir as oito classes atuais e cada novo padrão de forma isolada e em coincidência.
3. Implementar gradualmente a seleção da classe, a paleta, os gatilhos escolhidos, seus filtros e a publicação da Regra de Coloração. Verificar o exportador de alarmes existente.
4. Executar verificações locais, incluindo `./scripts/verificar-indicador.ps1 -Indicador engolfos-footprint` e geração do alarme.
5. Homologar a revisão no Editor de Estratégias do Profit como Regra de Coloração, no gráfico principal em WIN de cinco minutos, histórico e replay, registrando a versão, revisão, parâmetros, horário, resultado esperado e observado. Conferir também a virada de pregão, lacunas, dados ausentes, sinais coincidentes, rótulos e recarga.

## Critérios centrais de aceite

- Os oito padrões de fluxo e os seis gatilhos de preço qualificam pelos exemplos aprovados em compra e venda. Os controles de dados, sessão e fechamento continuam reproduzíveis.
- Cada gatilho de Price Action pode qualificar quando suas condições de preço são satisfeitas com OHLC válido, mesmo com dados de agressão indisponíveis. Confluência exige uma classe ativa de fluxo alinhada ou delta direcional acima da média e quantidade maior que a anterior.
- O Drible da Vaca clássico aparece no quinto candle após seu fechamento. O modo confirmado aparece no candle que fecha além do extremo do quinto dentro do prazo configurado.
- Candles sinalizados recebem a cor da família e o rótulo da classe, com `+` para confluência. Os parâmetros de cor por classe devem permitir personalização. Conflitos são cinza com `CONFLITO` e sem alerta direcional. A Regra de Coloração deve ser compilada e a exibição dos rótulos comprovada no Profit.
- Candles sem sinal mantêm a cor original do gráfico. A regra altera o gráfico principal e publica no máximo uma cor e um rótulo por candle fechado. A recarga de histórico reproduz a saída com os mesmos dados e parâmetros.
- O exportador de alarme continua gerando a estratégia com a classificação direcional equivalente à regra, inclusive quando uma classe é desativada ou há conflito.

## Aprovação

Plano aprovado pelo operador em 18/12/2026 para implementação como Regra de Coloração. Os parâmetros iniciais, a precedência e os resultados esperados serão consolidados no PRD, na especificação e nas tarefas do indicador. A disponibilidade dos rótulos na Regra de Coloração e a compilação ficam para a validação no Profit.
