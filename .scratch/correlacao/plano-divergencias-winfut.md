# Divergências intermercados no WINFUT

Adicionar ao indicador de Correlação intermercados a identificação visual da divergência entre o preço do WIN e cada uma das séries do painel. O primeiro perfil será o WINFUT, em gráfico de 1 minuto, incluindo os contratos de vencimento do WIN utilizados na homologação.

## Escopo inicial

- Evoluir o indicador existente [`correlacao.ntsl`](../../src/indicadores/correlacao.ntsl) para mostrar divergências por linha em relação ao preço do WIN.
- O painel continuará usando as variações percentuais e os grupos documentados no [PRD](prd.md) e na [especificação](spec.md).

## Comportamento atual

O painel possui doze saídas possíveis: VALE3, IFNC, PETR4, DI1FUT, WDOFUT, ISPFUT, retorno do ativo do gráfico, grupo direto, grupo inverso, cesta e duas médias. A configuração da captura usa grupos, cesta, ISPFUT e médias. O grupo inverso já pode ter seu sinal invertido pelo parâmetro `InverterGrupo`; os retornos individuais de DI e WDO são brutos. O retorno do WIN representa o próprio ativo de referência.

## Método de detecção (decisão confirmada)

Detectar divergências regulares de alta e baixa, com o preço do WIN como referência, por analogia ao [CVD Divergence](../cvd-divergence/spec.md). Comparar pivôs de preço com pivôs próprios confirmados de cada série e desenhar a ligação entre os extremos efetivamente comparados na respectiva linha no painel de correlação.

| Exemplo hipotético | Primeiro topo | Segundo topo |
| --- | ---: | ---: |
| Preço WIN | 167.500 | 167.900 |
| Grupo direto | −0,20% | −0,45% |

O preço faz uma máxima mais alta, enquanto o grupo direto forma uma máxima mais baixa. Se os pivôs atenderem aos critérios de associação, o grupo direto apresenta divergência regular baixista. A regra de alta é simétrica. A lógica deve considerar a orientação econômica das séries inversas e a configuração efetiva de inversão.

## Linhas elegíveis (decisão confirmada)

Detectar divergências em todas as fontes elegíveis que estejam visíveis na configuração operacional, incluindo ambas as médias de 45 e 100 períodos. Cada linha terá estado próprio, sem exigir confirmação por outras séries. As chaves de visibilidade existentes definem os traçados elegíveis.

| Plots | Fontes |
| --- | --- |
| 1–6 | VALE3, IFNC, PETR4, DI1FUT, WDOFUT e ISPFUT |
| 8–9 | Grupo direto e grupo inverso |
| 10 | Cesta conjunta quando o modo 2 estiver ativo |
| 11–12 | Médias de 45 e 100 períodos |

O plot do retorno do próprio WIN é a referência de mercado e fica fora da detecção intermercados.

## Parâmetros padrão (decisão confirmada)

O operador confirmou integralmente os padrões abaixo, que coincidem com os valores de entrada atuais do fonte. No modo separado (`TipoSomatorio(1)`), os traçados iniciais são ISPFUT, grupo direto, grupo inverso e médias de 45 e 100 candles. A cesta ficará disponível ao selecionar o modo conjunto (`TipoSomatorio(2)`).

```pascal
Vale("VALE3", feedBovespa);
SetorFinanceiro("IFNC", feedBovespa);
Petrobras("PETR4", feedBovespa);
Juros("DI1FUT", feedBMF);
Dolar("WDOFUT", feedBMF);
Observacional("ISPFUT", feedBMF);
TipoSomatorio(1); // 1 = grupos separados, 2 = acrescentar a cesta.
Considerar(2); // 1 = fechamento anterior, 2 = abertura da sessao.
MediaSimples(True);
InverterGrupo(True);
UsarMedias(True);
PeriodoCurto(45);
PeriodoLongo(100);
MostrarVale(False);
MostrarFinanceiro(False);
MostrarPetrobras(False);
MostrarJuros(False);
MostrarDolar(False);
MostrarObservacional(True);
MostrarAtivoGrafico(False);
MostrarGrupos(True);
MostrarCesta(True);
InicioVista(1000);
FimVista(1800);
InicioFuturos(900);
FimJuros(1800);
FimDolar(1830);
InicioObservacional(900);
FimObservacional(1800);
InicioGrafico(900);
FimGrafico(1825);
SeriesConferidas(True);
Diagnostico(0); // 1 a 6 na ordem dos seletores, 7 para o grafico.
ToleranciaFuturosMin(5); // Minutos apos o inicio para DI, dolar e observacional.
```

## Sensibilidade dos pivôs (decisão confirmada)

| Parâmetro | Padrão | Finalidade |
| --- | ---: | --- |
| `PeriodoPivo` | 3 | Candles exigidos de cada lado do extremo. |
| `ToleranciaBarras` | 2 | Distância máxima quando o pivô da fonte antecede o do preço. |
| `MaxBarrasEntrePivos` | 60 | Distância máxima entre os pivôs de preço comparados. |
| `ToleranciaPosterior` | −1 | Espera máxima por pivôs da fonte posteriores ao preço; −1 usa a tolerância anterior. A configuração 0 reduz a latência para o caso em que a linha lidera o preço. |

Reconhecer extremos pontuais e de platô. O platô usa a última barra consecutiva de mesmo valor como origem e exige a confirmação do extremo pelos vizinhos de cada lado, fora do patamar. A divergência regular continua exigindo diferença estrita entre os valores dos dois extremos comparados. Cada fonte, inclusive as médias, utiliza os mesmos parâmetros configuráveis.

## Desenho e publicação (decisão confirmada)

- `MostrarDivergencias(True)` habilita os sinais no WINFUT e nos contratos WIN de vencimento fixo, como WING27. A detecção ocorre em gráfico de 1 minuto, no modo operacional e com `SeriesConferidas(True)`.
- Cada divergência recebe um segmento finito verde para alta ou vermelho para baixa, ligando os pivôs da própria linha no painel de correlação. Um rótulo discreto com o nome da série e a direção será apresentado no candle de publicação, na altura do último extremo da fonte, para que se possa verificar o momento real do sinal. Os sinais simultâneos de séries diferentes permanecem independentes.
- Preço usa máximas e mínimas. Para os ativos do grupo direto, ISPFUT, cesta e médias, usar a orientação da linha apresentada. DI e WDO individuais têm orientação inversa. O grupo inverso usa orientação direta quando `InverterGrupo=True` e inversa quando `InverterGrupo=False`. O desenho usa o valor efetivamente plotado.
- Processar os pivôs confirmados de preço em ordem de origem e selecionar um novo pivô da fonte mais próximo dentro da tolerância. Conforme a correção motivada pela captura com `ToleranciaBarras=6`, quando não houver novo pivô elegível, o último pivô da fonte sem sinal pode ser reassociado a um extremo de preço posterior mais relevante, ainda dentro da tolerância. Cada origem da fonte permite uma única publicação como segundo pivô. Usar uma referência anterior de outra origem da fonte e selecionar o extremo de preço mais relevante, limitado pela distância máxima. O empate de distância temporal favorece a origem mais antiga, e o empate entre referências de mesmo valor favorece a mais recente.
- Publicar após confirmação de toda a janela de associação, somente com candles fechados. Com os padrões de 3 e 2 e tolerância posterior simétrica, o sinal fica disponível seis candles após a origem do segundo pivô de preço. A nova tolerância posterior configurável reduz a espera na medida em que diminui a janela posterior. Com período de pivô 3 e tolerância posterior 0, publicar quatro candles depois da origem. Nenhum segmento é criado antes dessa publicação.
- Reiniciar a memória de divergências em nova sessão, lacuna no gráfico ou indisponibilidade da série, preservando a fórmula e o aquecimento das médias do painel. Uma fonte inválida suspende sua própria detecção. Verificar o comportamento em histórico, Replay e recarga.

## Viabilidade no Profit

- A função `LineSegment` permite desenhar um segmento finito com valores e coordenadas de data e hora, seguindo a técnica já utilizada em [`cvd-divergence.ntsl`](../../src/indicadores/cvd-divergence.ntsl). A renderização de vários segmentos de cores diferentes na mesma janela percentual deve ser conferida na versão instalada do Profit.
- O código de CVD já oferece comparação estrutural, pivôs confirmados e associação temporal entre séries. Seus padrões são três candles de cada lado do pivô, dois candles de tolerância e sessenta candles de distância máxima. A publicação ocorre depois de a janela de confirmação estar completa. A homologação no Profit da revisão atual permanece pendente.
- Para DI e WDO individuais, os valores plotados são brutos; a comparação pode usar o sentido inverso e preservar os valores reais do traçado ao desenhar. No grupo inverso, considerar `InverterGrupo` para evitar uma dupla inversão.
- ISPFUT tem trechos em degraus na captura e DI também pode formar platôs. O detector deve implementar a regra confirmada de pivôs em platôs. As médias suavizadas também podem ter defasagem maior que as séries individuais; a mesma tolerância inicial de dois candles será ajustável na interface.

Referências: [Notas de atualização NTSL — LineSegment](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias) e [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf). O Context7 não retornou uma biblioteca correspondente à NTSL.

## Próximas etapas propostas

1. Consolidar os critérios de aceitação no PRD, detalhar a especificação por candle e dividir as tarefas verificáveis.
2. Definir casos de regressão para alta e baixa, platôs, orientação inversa, fontes simultâneas, médias, ocultação, interrupção de sessão, lacuna e histórico insuficiente. Preparar a implementação do detector e do desenho no indicador existente.
3. Conferir a estrutura e o SHA-256 do fonte pelo script do projeto e executar a regressão local. Verificar a preservação das fórmulas e dos padrões existentes.
4. Homologar a revisão no Profit Pro com WINFUT ou contrato de vencimento fixo, gráfico de 1 minuto e parâmetros padrão. O operador compilará no Editor de Estratégias e conferirá exemplos de alta, baixa e confirmação em Replay; registrar versão, ativo, parâmetros e resultados.

O operador aprovou o plano e autorizou a implementação no indicador existente. A evolução foi implementada e validada localmente na [tarefa 03](tasks/03-divergencias-winfut.md). A compilação e a homologação no Profit permanecem na [tarefa 04](tasks/04-validar-divergencias-profit.md).
