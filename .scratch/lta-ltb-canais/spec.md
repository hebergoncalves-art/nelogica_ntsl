# Especificação — LTA, LTB e canais em três escalas

## Entradas

`PeriodoPrimario(20)`, `PeriodoSecundario(10)` e `PeriodoTerciario(5)` representam o número de candles de **cada lado** do pivô. Usar mínimo 1. LTA e LTB compartilham o período da respectiva escala.

Cada sufixo `LTAPrimaria`, `LTBPrimaria`, `LTASecundaria`, `LTBSecundaria`, `LTATerciaria`, `LTBTerciaria` tem os controles abaixo.

| Prefixo | Inicial | Regra |
| --- | --- | --- |
| `Mostrar` | True | Exibe a família completa |
| `Mostrar50` | True | Centro original |
| `ProjecoesAcima` | 0 | Inteiro de 0 a 5 |
| `ProjecoesAbaixo` | 0 | Inteiro de 0 a 5 |
| `Mostrar50Projecoes` | True | Centros das réplicas |
| `Cor` | Verde, vermelho, azul, laranja, ciano, magenta | Uma por família |
| `Espessura` | 3, 3, 2, 2, 1, 1 | Inteiro de 1 a 5 nas bordas originais. Centro e projeções usam espessura 1. |

## Regras por candle

1. Na execução do candle `t`, avaliar somente candles fechados. Um candidato na barra `b = t-N-1` é fundo se `Low(b)` for estritamente menor que as mínimas dos `N` candles anteriores e dos `N` posteriores. Para topo, avaliar a máxima estritamente superior. Exigir histórico suficiente e OHLC válidos. Topo e fundo podem ser confirmados no mesmo candle e tratados independentemente. Empates não constituem pivôs estritos.
2. Cada direção e escala conserva último pivô elegível, âncoras geométricas, âncora protegida, largura, inclinação, referência de BOS e pendência de promoção. Na ausência de canal, o novo pivô e o último pivô da mesma direção formam a base se o par tiver inclinação coerente e a primeira âncora permanecer protegida por fechamento até a publicação.
3. Antes dos pivôs, processar o fechamento anterior para cada família. Invalidar por fechamento estritamente abaixo do fundo protegido ou acima do topo protegido. Registrar a barra da ruptura e descartar pivôs que antecedam ou coincidam com essa ruptura para a formação seguinte. Não invalidar por pavio ou toque. Aguardar novos pivôs elegíveis.
4. A primeira âncora é inicialmente protegida. Definir a referência de BOS pela maior máxima (alta) ou menor mínima (baixa) entre a origem da primeira âncora e imediatamente antes da segunda. O novo fundo/topo pode ser promovido por fechamento estrito além da referência na direção da tendência, inclusive durante a janela de confirmação posterior à âncora. Um fechamento contra a segunda âncora anterior à promoção cancela sua elegibilidade. Se o pivô protegido for rompido, invalidar a família.
5. Num canal válido, novo fundo ascendente ou topo descendente substitui o par pelo segundo pivô vigente e novo pivô. Se um novo extremo confirmado constituir correção interna estritamente entre a âncora recente e o nível protegido, usar a âncora protegida e o novo extremo. Preservar o nível protegido até a promoção por BOS. Empates e extremos inelegíveis não substituem a geometria. Aceitar apenas pares com coordenadas distintas, inclinação coerente, largura positiva e histórico válido.
6. Calcular `m = (pB-pA)/(bB-bA)` e a linha de tendência `T(x)=pA+m×(x-bA)`. Examinar todos os candles do intervalo fechado `[bA,bB]`. Em alta, `W=max(High(x)-T(x))`, `L(x)=T(x)`, `U(x)=T(x)+W`. Em baixa, `W=max(T(x)-Low(x))`, `U(x)=T(x)`, `L(x)=T(x)-W`. O centro é `L(x)+W/2`. O preço fora da faixa não altera a largura quando as âncoras continuam iguais.
7. Réplica `k` acima ou abaixo desloca ambas as bordas e seu centro por `+kW` ou `-kW`. Reusar as bordas compartilhadas. Na renderização, quantizar uma única largura e deslocamento central ao incremento mínimo do ativo, preservando âncoras e paralelismo (centro pode diferir em até meio tick, se a largura quantizada for ímpar em ticks).
8. Usar o estado da barra anterior, inclusive em recálculo intrabar, sem reiniciar na troca de sessão. A visibilidade afeta somente o desenho. Usar as coordenadas de data/hora das âncoras e as chamadas de desenho fixas e independentes de `LineSegment` no último candle, com extensão à direita. Linhas originais sólidas, centros tracejados e projeções em estilo distinto. Validar a substituição de desenhos e quantidade máxima de linhas na versão instalada do Profit.

## Casos de teste definidos

| Caso | Observação pela interface gráfica do indicador |
| --- | --- |
| Formação simultânea | Com N=1, fundos 100 na barra 1 e 110 na barra 3, máximas 116, 130 e 116, a LTA tem largura 25. Seus limites são 100–110 e 125–135. Topos 130 na barra 2 e 125 na barra 4 coexistem com a LTA uma vez confirmados. |
| Confirmação causal | Os sinais só surgem na primeira barra que sucede a confirmação; alterações na barra em formação não mudam o desenho. |
| Projeções e visibilidade | Até 23 segmentos por família quando todos os centros e cinco réplicas de cada lado estão habilitados. Ocultar uma direção conserva a outra. |
| Largura fixa e reajuste | Extremo além da paralela preserva o canal até novo pivô elegível. Novo par recalcula largura pelo próprio intervalo. |
| BOS e correção | Com fundos 100 e 110, fundo confirmado 106 reancora em 100–106 quando 100 segue protegido. Após BOS favorável a 110, um fechamento abaixo de 110 invalida. |
| Espelhamento | Espelhar a série de alta e testar a LTB, inclusive promoção, correção e invalidação. |
| Históricos | Testar empates de extremos, alteração independente dos três períodos, recarga, mudança de sessão e gráfico diário. Conferir a quantização em ativo com tick de 5. |

## Referências

- [Plano aprovado](../canais-estruturais/plano-lta-ltb.md)
- [Motor estrutural anterior](../canais-estruturais/spec.md)
- [Manual NTSL da Nelogica](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf)
- [Notas NTSL e editor de estratégias](https://ajuda.nelogica.com.br/hc/pt-br/community/posts/13442294857499-Notas-de-Atualiza%C3%A7%C3%A3o-NTSL-Automa%C3%A7%C3%A3o-e-Editor-de-Estrat%C3%A9gias)
