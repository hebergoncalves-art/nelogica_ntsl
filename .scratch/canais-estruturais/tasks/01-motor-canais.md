# 01 — Motor estrutural e projeções

Status: validada localmente

Dependências: [PRD](../prd.md) e [spec](../spec.md).

## Aceite

- [x] CE-01 a CE-07. Implementar o indicador e os controles conforme a especificação.
- [x] Usar a interface de segmentos do fonte real em regressões sintéticas com resultados esperados previamente definidos no PRD e na spec.
- [x] Conferir formação após confirmação, alta e baixa, renovação do extremo e da inclinação, CHoCH e inversão, empates, pavios, independência dos períodos e parâmetros.
- [x] Conferir preços das linhas de 50% e das projeções, habilitação por escala, contagem, limites, o último candle, recálculo intrabar e mudança de sessão.
- [x] Executar o verificador estrutural e registrar SHA-256 do fonte.

## Evidência

- Fonte `src/indicadores/canais-estruturais.ntsl` no diretório de trabalho sobre a revisão `5ad6392`.
- SHA-256 `4b7155ade310eed85043e4cdc313af659a583816e130920bae80be2d1dad9f9d`.
- `node scripts/testar-regressao-canais-estruturais.cjs` passou os sete grupos de casos, incluindo invalidação de candidato contrário, máxima de 49 segmentos nas três escalas, projeção após alteração das âncoras, recarga e as coordenadas de âncoras entre sessões.
- `./scripts/verificar-indicador.ps1 -Indicador canais-estruturais` concluiu com o SHA-256 registrado.
- Compilação, substituição efetiva dos segmentos e geometria visual no Profit dependem da [tarefa 02](02-validar-profit.md).

## Revisão V2

- Em resposta ao gráfico vazio da revisão V1, a preparação geométrica passou a preencher arrays por escala e todas as chamadas `LineSegment` foram deslocadas para blocos individuais fora do laço. O motor estrutural foi preservado.
- A regressão foi ampliada com as janelas 20/10/5 em barras sintéticas de 5 minutos e a verificação da sonda e do texto de diagnóstico. Os oito grupos passaram.
- SHA-256 conferido pelo verificador: `4ab8520ed45062328a7bdeda608d62e25311e9a0cc88f8d333595379b466614c`.

## Revisão V3

- O compilador do Profit reportou oito avisos de contexto posicional na V2, correspondentes a todas as referências diretas `Date[...]` e `Time[...]` dentro de condicionais e laços. As coordenadas passaram a ser capturadas em séries próprias no início da avaliação da barra, conforme o precedente do indicador CVD.
- A nova regressão CE-09 falhou na V2 detectando exatamente oito referências e passou na V3. Os nove grupos de regressão passaram. O verificador confirmou SHA-256 `ca4f201dd34327a16333f512e8597f7f21cd364ab47864482a54db91a47ec720`.

## Revisão V4

- A V3 desenhou a sonda amarela `TESTE CE`, mas os canais e os textos de diagnóstico permaneceram invisíveis na captura do Profit. A V4 move a avaliação das janelas de pivôs para chamadas nativas independentes fora dos laços do motor, mantendo a regra estrutural. A telemetria utiliza o texto de `LineSegment`, que funcionou no gráfico, e acrescenta a sonda ciano com extrapolação.
- Os nove grupos de regressão passaram. SHA-256 conferido: `f45eefd18f68009b8f8c2650212ecd9489bf9f8a90e174da04aedc3168fd14b2`.

## Revisão V5

- A V4 exibiu as sondas finita e extrapolada. O diagnóstico mostra `M=1`, `J` nas três escalas e `P:0`, `S:0`, `T:0`, com pivôs históricos presentes. A falta de linhas resulta da ausência de sentido ativo no motor naquele candle.
- A revisão V4 equiparava o último pivô geométrico ao nível protegido mesmo na ausência de BOS. A V5 distingue as duas referências por padrão e mantém o modo imediato disponível. O novo caso CE-10 reproduz uma correção abaixo da segunda âncora que deveria preservar a primeira protegida enquanto ainda não ocorreu BOS. A V4 invertia a estrutura nesse caso; a V5 preserva o canal. Foram conferidos espelhamento, promoção durante a janela de confirmação, perda de elegibilidade da âncora rompida antes do BOS e modo anterior.
- Os dez grupos de regressão passaram. SHA-256 conferido: `7680c8c08391d08f16c0e4de38e198e1905a36fd08f704f9290ea635d7e8425e`.

## Revisão V6

- O usuário confirmou visualmente a presença simultânea dos canais primário, secundário e terciário na V5. Os segmentos do primário ficaram distantes do preço após uma correção, e o secundário apresentou divergência visual entre as linhas na extensão.
- A V6 conserva as coordenadas do nível protegido e reajusta a geometria ao confirmar um extremo interno entre a última âncora e o nível protegido. A renderização usa a mesma largura e a mesma variação quantizadas ao incremento mínimo para todas as paralelas. O diagnóstico inicia desabilitado.
- Foram acrescentados casos de reancoragem na alta e na baixa, inclusive com âncora protegida promovida por BOS, e o caso CE-11 de paralelismo no tick de 5 pontos. Os onze grupos passaram. SHA-256 conferido: `8144943584f2100154f99f0e4728d4e3c77bfac3705ac6a4fa756961f4cf4723`.

## Revisão V7

- Nas capturas da V6 em 1, 5 e 60 minutos os segmentos estão visíveis; no gráfico de 1 minuto o centro magenta ainda diverge levemente dos limites. O centro de um canal de largura ímpar em ticks podia ser enviado entre ticks e sofrer arredondamento independente. O deslocamento central passou a ser quantizado uma única vez para ambos os endpoints do canal e das projeções. A regressão CE-11 passou com largura de 15 pontos e tick de 5.
- Os onze grupos de regressão passaram. SHA-256 conferido: `7a108c48f0743b7063653a2e00cffcdf353cea7144dcbc29e7d5fd8f996480a4`.

## Períodos longos

- Para os parâmetros de 5.473, 1.292 e 305 informados pelo usuário, `node scripts/testar-regressao-canais-estruturais.cjs --janelas-longas` passou o caso CE-12. A sequência sintética com três pivôs publica os canais nas barras 308, 1.295 e 5.476, na ordem terciário, secundário e primário. Isso comprova o suporte das janelas longas no interpretador local, respeitando o atraso de confirmação de cada escala. No Replay real, uma escala ainda pode ficar neutra após invalidação ou ausência de três pivôs elegíveis.
- O conjunto alternativo 1.292/305/72 também passou no mesmo cenário com `node scripts/testar-regressao-canais-estruturais.cjs --janelas-1292`, publicando nas barras 75, 308 e 1.295. Nenhuma alteração no fonte é necessária para utilizar esses valores.

## Revisão V8

- A pedido do usuário, o terciário ganhou quantidades de projeções superiores e inferiores independentes, de zero a cinco, e opção de centro de 50% das projeções.
- CE-13 falhou antes da implementação e passou após a inclusão dos segmentos fixos para o terciário. Conferidos preços, cores, centros independentes, visibilidade, invalidação, saturação das quantidades e total de 69 segmentos nas três escalas. `node scripts/testar-regressao-canais-estruturais.cjs --janelas-1292` passou os treze grupos de testes.
- SHA-256 conferido: `3bf6a37ec2523ca593c1fda016be5640f88ea2ee5ab00492761b525ab0a30a49`.
