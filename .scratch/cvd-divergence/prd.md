# PRD — CVD Divergence

## Objetivo

Identificar no Profit Pro divergências estruturais regulares de alta e baixa entre o preço e três séries selecionáveis independentemente: Cumulative Delta (CVD), RSI (IFR) e Balança do Poder (BOP). A divergência baixista combina um topo de preço mais alto com um topo da fonte mais baixo, e a altista combina um fundo de preço mais baixo com um fundo da fonte mais alto.

## Regras adotadas para a implementação

- Usar pivôs independentes de preço e de cada fonte, associados por proximidade temporal. Confirmar extremos e pareamento exclusivamente com candles fechados.
- Usar `AccAgressSaldo(1)` como série acumulada em quantidade, com tipos financeiro e negócios disponíveis como parâmetros. Confirmar a equivalência com o fechamento do CVD nativo na homologação.
- Comparar cada novo pivô de preço pareado com o maior topo anterior pareado (ou menor fundo, no espelho altista) dentro da janela estrutural e do mesmo trecho contínuo de pregão. Oferecer como opção a comparação consecutiva da primeira revisão.
- Usar `RSI(PeriodoRSI, TipoRSI)` e `BalanceOfPower(PeriodoBOP, TipoMediaBOP)` nativos. Permitir habilitar ou desligar cada fonte, com CVD ativo inicialmente.
- Exibir a linha entre os pivôs divergentes e o sinal no candle de publicação na escala do preço, CVD, RSI ou BOP, em instâncias configuradas para cada escala. Agrupar as fontes no rótulo de preço por direção sem duplicar segmentos com origens iguais.
- Detectar alta e baixa por padrão, preservando a opção de desligar o espelho altista.
- Parâmetros iniciais: três candles por lado do pivô, tolerância de duas barras entre extremos e distância máxima de 60 candles entre pivôs comparados. Homologar inicialmente em WIN, 1 e 5 minutos.

## Exemplo

| Série | Primeiro topo | Segundo topo | Estrutura |
| --- | ---: | ---: | --- |
| Preço (WIN, pontos) | 130.000 | 130.300 | Máxima mais alta |
| CVD (contratos, exemplo) | +8.000 | +5.500 | Topo mais baixo |

## Viabilidade técnica

O Manual NTSL descreve `AccAgressSaldo(Tipo: Integer): Float`, com opções de acumulação financeira, quantidade e número de negócios. O Cumulative Delta nativo apresenta candles e permite escolher as mesmas três unidades. A equivalência entre a função e os fechamentos do indicador nativo, a disponibilidade de máximas e mínimas dos candles de CVD, o histórico e o comportamento na troca de pregão precisam ser verificados no Profit.

- [Manual NTSL da Nelogica — AccAgressSaldo](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=215)
- [Cumulative Delta — Central de Ajuda Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/360048688752-Cumulative-Delta)
- [IFR (RSI) — Central de Ajuda Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/360040975932-IFR-%C3%8Dndice-de-For%C3%A7a-Relativa)
- [Balança de Poder — Central de Ajuda Nelogica](https://ajuda.nelogica.com.br/hc/pt-br/articles/11642427517595-Balan%C3%A7a-de-Poder)

## Critérios de aceitação

| Caso | Resultado esperado |
| --- | --- |
| CVD-01 | Dois topos de preço crescentes associados a dois topos de CVD decrescentes produzem divergência baixista no candle de publicação. |
| CVD-02 | Extremos podem estar em candles diferentes dentro da tolerância. Escolher o candidato de menor distância, com preferência pelo mais antigo em empate. |
| CVD-03 | Empates dos extremos comparados ou dos vizinhos de um pivô, CVD com topo crescente, pivô atual sem associação e reutilização de extremo de CVD impedem a divergência. No modo consecutivo, o pivô intermediário sem associação também interrompe a comparação. |
| CVD-04 | A opção altista, ligada por padrão nesta evolução, reconhece o espelho de CVD-01. Desligada, omite sinais altistas. |
| CVD-05 | A distância máxima entre pivôs é inclusiva. Data, lacuna e dados inválidos rompem a cadeia de comparação. Configurações incompatíveis omitem os sinais das fontes afetadas. |
| CVD-06 | Publicar somente após a confirmação do preço e de todos os candidatos da janela de pareamento. Ticks do candle de publicação e recarga preservam os eventos históricos. |
| CVD-07 | Modo preço desenha a linha na escala do ativo. Modo CVD plota valores fechados e desenha a linha com coordenadas do fluxo. Ambos identificam a publicação por rótulo. |
| CVD-08 | O fonte compila no Profit Pro e a série é confrontada com os fechamentos do CVD nativo. Validar histórico e Replay. |
| CVD-09 | Um novo topo que supera a maior referência pareada das últimas 60 barras produz divergência se o CVD associado for menor, mesmo quando pivôs internos apresentam fluxo crescente. Um topo empatado não produz evento. |
| CVD-10 | Os segmentos recebem coordenadas temporais capturadas em séries do indicador e variáveis escalares no momento do desenho, eliminando os acessos posicionais diretos a Date e Time reportados pelo compilador. |
| CVD-11 | Diagnóstico opcional informa disponibilidade dos dados, último topo avaliado, referência, valores comparados e razão de ausência de sinal. |
| CVD-12 | As três fontes emitem sinais regulares independentemente. Fonte desabilitada ou com configuração inválida omite seus sinais sem impedir as outras. Ausência de agressão interrompe apenas CVD. |
| CVD-13 | RSI e BOP respeitam a mesma tolerância, uso único, comparação estrutural/consecutiva e fronteiras temporais. Histórico insuficiente, empates e valores fora da faixa são rejeitados. Zero e BOP negativo são válidos. |
| CVD-14 | Modo 0 consolida sinais simultâneos por direção, desenha uma linha por par de preço distinto e identifica as fontes. Modos 1, 2 e 3 exibem apenas a fonte daquela escala em candles fechados. |
| CVD-15 | Na recarga e em ticks da barra de publicação, os sinais de RSI e BOP mantêm os mesmos valores e origem. |
| CVD-16 | Compilar a nova revisão no Profit Pro, confrontar RSI/BOP e CVD com os fechamentos dos indicadores nativos e validar histórico e Replay. |

[Especificação](spec.md) · [Plano aprovado](plano-rsi-balanca-do-poder.md) · [Tarefas da evolução](tasks/05-integrar-fontes-e-regressao.md)
