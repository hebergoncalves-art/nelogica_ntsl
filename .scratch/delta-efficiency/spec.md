# Especificação — Delta Efficiency

## Interface

- Estratégia de Indicadores, inserida em nova janela. Gráfico temporal de 1 ou 5 minutos, com homologação inicial em contrato de WIN de vencimento definido. `AgressionVolBuy` e `AgressionVolSell` fornecem a fonte de agressão. Confirmar a unidade em contratos e disponibilidade do módulo no Profit antes de homologar.
- `MinDeltaPct(20.0)`, `IntensidadeMin(0.5)`, `IntensidadeForte(1.5)`, `EficienciaBaixa(0.25)`, `EficienciaAlta(0.75)` e `MaxDeslocAbsATR(0.5)` são configuráveis. Exigir Delta% entre 0 e 100, intensidade mínima positiva, intensidade forte maior ou igual à mínima, limiar baixo não negativo, limiar alto estritamente maior que o baixo e deslocamento máximo não negativo. Configuração incompatível suprime a eficiência e informa `CONFIG_INVALIDA`.
- `MostrarPainel(True)`, `TamanhoFontePainel(10)` e `RecuoPainelBarras(64)` controlam somente apresentação. Limitar tamanho a 8–18 e recuo a 1–512, limitado pelo histórico disponível. `CorTextoPainel(clWhite)` e `CorCabecalhoPainel(clAqua)` permitem adaptar o contraste ao tema do gráfico. `ModoDesenhoPainel(0)` usa segmentos curtos com alinhamento esquerdo. O modo 1 usa linhas horizontais com os mesmos textos e posições na escala como alternativa de compatibilidade visual.

## Dados e referências

- Registrar data e hora de abertura segundo o gráfico. Validar OHLC positivo, abertura e fechamento dentro de [mínima, máxima], agressões não negativas e soma positiva. Ambos os volumes zero resultam em agressão indisponível. Campos independentes válidos permanecem disponíveis no diagnóstico.
- O ATR de Wilder(14) usa a média dos primeiros 14 TRs válidos consecutivos como semente. No primeiro candle carregado ou de novo pregão, TR = máxima − mínima. Nos demais, TR = máximo entre máxima − mínima, módulo de máxima − fechamento anterior e módulo de mínima − fechamento anterior. Preservar o ATR entre datas, excluir o gap noturno e reiniciar o aquecimento após OHLC inválido ou lacuna intradiária. A referência do candle é anterior à sua própria incorporação. ATR anterior zero ou ausente impede a eficiência.
- A faixa é o intervalo de 30 minutos que contém a hora de abertura. Usar até os dez pregões observados imediatamente anteriores, sem incluir o atual. Considerar somente candles válidos, com delta positivo para a referência compradora e delta negativo para a vendedora. A amostra é o módulo do delta, sem aplicar o filtro de intensidade ou Delta%. Exigir pelo menos 20 amostras e cinco datas distintas por lado. A mediana é o valor central para quantidade ímpar ou a média dos dois centrais para quantidade par.
- Reutilizar as referências calculadas na primeira barra de cada combinação de pregão e faixa. Manter os dados como séries causais e usar arrays temporários de até 300 amostras por lado na ordenação. A busca por barra pode percorrer até 15.840 posições (onze dias completos de 1 minuto), parando ao sair dos dez pregões anteriores. Isso evita dependência de uma fila de processamento mutável em reavaliações.

## Cálculo e estados

`D = compra − venda`; `D_PCT = 100 × D / (compra + venda)`; `I = abs(D) / mediana`; `R = (fechamento − abertura) / ATR anterior`; `E = sinal(D) × R / I`.

`R` preserva o sentido do preço. `E` positivo indica deslocamento alinhado à agressão nos dois lados; negativo indica divergência.

1. Se configuração, período, data/hora, preços ou agressões forem inválidos, estado `INDISPONIVEL` com motivo. Se a agressão for válida e D = 0, `NEUTRO`, sem eficiência definida. A referência de delta não tem lado nessa condição.
2. Para delta diferente de zero, exigir referência histórica e ATR anterior. Quando ausentes, `INDISPONIVEL` com motivos `REF_INSUF` ou `ATR_INSUF`. Em seguida, aplicar Delta% absoluto ≥ mínimo e intensidade ≥ mínima. Caso contrário, `PRESSAO_BAIXA`, sem eficiência definida.
3. Para pressão elegível, classificar `DIVERGENCIA` se E < 0, `BAIXA` se 0 ≤ E ≤ limiar baixo, `ALTA` se E ≥ limiar alto e `MODERADA` nos demais casos. As comparações usam os valores sem arredondamento da telemetria.
4. `ABS=SIM` se I ≥ intensidade forte, E ≤ limiar baixo e abs(R) ≤ deslocamento máximo. Em outro caso elegível, `NAO`. Sem eficiência definida, `NA`.

## Publicação e telemetria

- Plot 1 em histograma com altura assinada da eficiência, cores verde RGB(49,214,92) e vermelho RGB(240,82,82) por lado agressor. Plot 2 é a linha zero cinza. Um ponto na linha zero diferencia doji elegível (cor do lado) e delta zero (cinza). `PRESSAO_BAIXA` e `INDISPONIVEL` suprimem o Plot 1. A última barra permanece sem histograma até a chegada da sucessora. O cálculo das séries é determinístico inclusive na reavaliação do candle anterior.
- Cabeçalho `DELTA_EFFICIENCY_V1 | ATIVO=<ticker> | PER=<min> MIN | EST=FECHADO | PUB=<data/hora da barra atual>`. Cabeçalho de colunas estável `DATA/HORA | CLOSE | LADO | DELTA | D_PCT | INT | MOV_ATR | EFF | EST | ABS`. Cada linha usa `YYYYMMDDTHHMM` e `C`, `V`, `0` ou `NA` para o lado. Delimitador ` | `; campos indisponíveis `NA`, decimais com precisão fixa (percentual 2, razões 3, contratos e preço 4 e 2 respectivamente). O separador decimal efetivo depende do terminal. Não abreviar contratos em milhares.
- Cinco linhas na ordem mais recente para a mais antiga, incluindo candles indisponíveis com seu carimbo. Quando faltarem barras históricas, preencher a linha com `SEM_HISTORICO`. Diagnóstico do último candle fechado com volumes de compra/venda, referência, ATR, observações, datas e razão do estado, e linha curta com os limites ativos. O painel jamais reutiliza uma leitura antiga como se pertencesse a um candle indisponível.
- Desenhar o box somente na última barra. Usar chamadas individuais de `LineSegment` com coordenadas na escala da eficiência, rótulos à esquerda e recuo por barras, seguindo o padrão da telemetria existente. Construir os textos a partir das séries numéricas e booleanas dos candles fechados. Reservar espaço acima do histograma usando a amplitude recente para espaçar linhas. O Plot 3 contém um único ponto de referência para a escala automática enquanto o painel estiver ativo. No modo alternativo as mesmas linhas são desenhadas com `HorizontalLineCustom`. Conferir a posição, escala, tamanho e substituição dos textos na versão do Profit em uso.

[PRD](prd.md) · [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf) · [Footprint](https://ajuda.nelogica.com.br/hc/pt-br/articles/360061300911-Plugin-Tape-Reading-Gr%C3%A1fico-Tape-Reading-Footprint)
