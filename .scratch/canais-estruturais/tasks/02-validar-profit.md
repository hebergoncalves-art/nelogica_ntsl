# 02 — Compilação e homologação visual no Profit Pro

Status: ready-for-human

Dependência: [01 — Motor estrutural e projeções](01-motor-canais.md).

## Aceite

- [ ] Compilar o fonte como Estratégia de Indicadores. Registrar a versão do Profit, módulo, SHA-256 e resultado da compilação.
- [ ] Começar com apenas o primário habilitado e projeções zeradas. Conferir as âncoras nos três pivôs, limites paralelos, centro de 50% e extrapolação à direita.
- [ ] Habilitar projeções superiores e inferiores independentemente, alterando 0→2→1→0 em cada lado. Conferir contagem, largura e centro. Verificar as linhas removidas ao diminuir as quantidades.
- [ ] Validar atualização de topo/fundo, ajuste de inclinação, invalidação por fechamento, CHoCH sem e com candidato contrário, e ausência de linhas antigas após mudanças, recarga e Replay.
- [ ] Habilitar todos os canais. Conferir independência das escalas, cores, espessuras e visibilidade. Conferir também as projeções do terciário, seus centros, alternância de quantidade 0→2→1→0, ocultação e limite de cinco por lado.
- [ ] Repetir em um ativo com gráfico temporal de 1 ou 5 minutos e em diário, incluindo âncoras em sessões diferentes. Se ocorrer divergência, registrar a coordenada e o resultado observado.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte conferido (V8) | `3bf6a37ec2523ca593c1fda016be5640f88ea2ee5ab00492761b525ab0a30a49` |
| SHA-256 do fonte compilado | Pendente |
| Versão, módulo e compilação | Pendente |
| Ativo, período, datas e parâmetros | Pendente |
| Resultado visual e Replay | Pendente |

## Investigação de 21/12/2026

- A captura fornecida pelo usuário mostra `Canais_Estruturais_Hebim v1` aplicado ao gráfico WINFUT/WING27 de 5 minutos, com os três canais habilitados e períodos 20/10/5. Nenhuma linha de canal está visível. O hash da instância instalada e a versão do Profit ainda precisam de confirmação.
- A regressão local da V1 passou. Sem os OHLC da captura ou estado interno do Profit, a causa da ausência de canais não foi isolada. As hipóteses são ausência de candidato ativo, perda de estado entre avaliações e falha da emissão/ancoragem de segmentos no renderizador.
- A V2 move as chamadas de desenho para fora do laço e adiciona diagnóstico temporário, ligado por padrão. Reaplicar o fonte no mesmo gráfico e observar os canais, o texto `CE V2` e o segmento amarelo `TESTE CE`. Se os canais permanecerem ausentes, registrar uma captura desses elementos (inclusive se estiverem ausentes). `MEM=0` indica falta de recuperação da barra anterior; `1/V` ou `2/V` identifica canal geometricamente disponível. A sonda verifica o desenho isolado de `LineSegment`.
- Os oito grupos de regressão locais, inclusive janelas 20/10/5 em sequência temporal de 5 minutos, passaram. A causa visual e a homologação continuam pendentes da execução no Profit.
- Retorno do Editor para V2: `Código Compilado`, com oito avisos de contexto posicional indefinido em condicionais e laços, nas linhas 176, 181, 201, 202, 633, 634, 635 e 636. São os oito acessos históricos diretos a data ou hora. Na V3, os acessos foram substituídos por consultas às séries próprias, e os nove grupos de regressão passaram. Recompilar no Profit e conferir se os avisos desapareceram e se o gráfico exibe os canais, o diagnóstico `CE V3` e a sonda `TESTE CE`.
- A nova captura mostra a sonda amarela `TESTE CE` desenhada no gráfico, inclusive atravessando a divisão de sessão. Os canais e os textos `PlotText` não aparecem. Isso confirma a emissão de pelo menos um segmento finito, sem comprovar a existência de canal calculado nem o comportamento da extrapolação.
- Na V4, conferir as linhas dos canais, o texto da linha amarela `CE V4 M=... B=... P:... S:... T:...` e a linha ciano `EXT CE`. A janela de pivôs é avaliada fora do laço com as funções próprias da NTSL. A regressão local confirma os resultados esperados; a causa exata do gráfico vazio ainda depende do estado exibido no Profit.
- O usuário forneceu como referência um canal de alta traçado manualmente no gráfico, com a linha inferior partindo do fundo de 164.657 e encontrando a região de fundos mais altos à direita, linha superior paralela sobre a região dos topos e linha de 50% equidistante. Os três limites se estendem para a direita. Este é o formato visual de referência para a homologação de um canal ativo. A captura mantém o texto `TESTE CE`, da sonda anterior à V4; o estado dos pivôs e dos candidatos da V4 ainda precisa ser observado.
- Na captura da V4, a linha amarela mostra `M=1`, `B=109.604`, `P:0-J/109.555/109.578`, `S:0-J/109.573/109.593` e `T:0-J/109.586/109.593`. A linha ciano extrapolada está visível. A recuperação do estado, janelas válidas, pivôs históricos e os dois modos de desenho foram observados. Todos os canais estavam neutros. A V5 preserva a estrutura durante correções internas enquanto o nível protegido por BOS permanecer válido; a opção `ProtecaoPorBOS=False` mantém o comportamento anterior. A captura não revela os rompimentos históricos, portanto a causa individual da invalidação de cada escala permanece a confirmar. Testar com `ProtecaoPorBOS=True` e, se ainda houver escala neutra, registrar o diagnóstico `/X` da última invalidação.
- Nas duas novas capturas da V5, observaram-se as três escalas com seus limites e centros, no gráfico WINFUT/WING27 de 5 minutos. O primário azul permanecia muito acima do preço depois da correção; as linhas do secundário laranja divergiam na extensão. A V6 corrige a reancoragem em extremo interno confirmado e o cálculo de variação/altura compartilhados no incremento mínimo. Conferir as curvas contra o canal manual, inclusive em dois níveis de zoom, e desabilitar `MostrarDiagnostico` para ocultar as sondas amarela e ciano. A exibição básica foi confirmada na V5; a validação da geometria da V6, projeções e Replay continua pendente.
- Em 21/12/2026 às 10:10–10:13, as capturas da V6 mostram WINFUT/WING27 nos períodos de 1, 5 e 60 minutos, com janelas 20/10/5, projeções zeradas, 50% habilitado, proteção por BOS ativa e diagnóstico desabilitado. As três escalas aparecem em 1 e 5 minutos, enquanto em 60 minutos aparece o terciário. Os estados primário e secundário no período de 60 minutos não foram observados com diagnóstico ativo, por isso sua ausência permanece a conferir. Há ainda pequena divergência do centro magenta na extensão de 1 minuto. A V7 ajusta o centro ao incremento mínimo de preço para preservar a variação compartilhada.
- Em Replay do WINFUT de 15/12/2026, gráfico de 1 minuto, o usuário configurou 5.473 candles no primário, 1.292 no secundário e 305 no terciário. Apenas o terciário de baixa aparece na captura. Os períodos são janelas de confirmação à direita, equivalentes a 91h13, 21h32 e 5h05 de candles de um minuto, respectivamente. O tempo civil pode ser maior devido a interrupções de negociação. Sem o diagnóstico ativo ou os OHLC do Replay, a existência de candidatos válidos nas duas escalas maiores não está confirmada.
- No mesmo Replay, o usuário também apresentou 1.292/305/72 candles. Os canais secundário e terciário de baixa estão visíveis. O primário continua sem exibição nessa captura. O cenário sintético CE-12 confirma que a combinação é aceita pelo motor, quando cada escala possui os três pivôs elegíveis e confirmados.
- A V8 inclui as projeções independentes do terciário, solicitadas posteriormente. A regressão local confirmou as 69 chamadas de desenho no máximo das três escalas. A compilação e a capacidade simultânea de desenho ainda dependem da plataforma.
