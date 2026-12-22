# PRD — Absorption & Exhaustion Confirmed

## Objetivo

Identificar absorção (ABS) e exaustão (EXH) da agressão no Profit Pro e confirmar o padrão pela reação subsequente do preço. O indicador independente publica marcadores sobre o gráfico e um box opcional legível por operador e agente de IA. A primeira homologação usa WIN de vencimento fixo em 1 e 5 minutos.

## Decisões aprovadas

- ABS pode ocorrer em qualquer candle elegível. EXH exige novo extremo local. O contexto estrutural acompanha os eventos na telemetria.
- Os limiares, a janela de extremos e o prazo de reação são entradas ajustáveis.
- Quatro candidatos podem coexistir, um por tipo e lado agressor. O primeiro permanece até confirmação, cancelamento ou expiração.
- Marcadores de confirmação sobre o preço, box opcional, estados intermediários configuráveis e alarme desligado por padrão.
- A confirmação caracteriza um padrão de agressões executadas e reação do preço. Trapped Aggressors é uma entrega posterior do roadmap.
- A evolução aprovada adiciona Balança do Poder (BOP) e Weis Wave (WW) como fontes independentes e opcionalmente habilitáveis. A BOP caracteriza hipóteses pela ação do preço e a WW pelo saldo acumulado de ondas confirmadas. Toda publicação exige reação observável do preço.
- Os controles independentes vêm com agressão habilitada e BOP e WW desabilitadas. Os sinais identificam origem, agrupam coincidências por lado e candle e preservam seus registros individuais.

## Critérios de aceitação

| Caso | Resultado esperado |
| --- | --- |
| AE-01 | Compra, venda, delta, Delta%, lado, mediana causal por faixa/lado e ATR coincidem com as referências e os dados válidos. Excluir o pregão atual da mediana e o gap noturno do TR. |
| AE-02 | Dados/configuração inválidos ou referência insuficiente produzem diagnóstico e `NA`, sem novos candidatos indevidos. |
| AE-03 | ABS espelhada, divergência, doji, pressão insuficiente e limites inclusivos. A hipótese é compatível com o Delta Efficiency nos padrões equivalentes. |
| AE-04 | EXH espelhada, novo extremo de pelo menos um tick, teste anterior forte e enfraquecimento até os limiares inclusive. Sem os critérios, sem candidato EXH. |
| AE-05 | Reação posterior estritamente além do extremo oposto, com deslocamento mínimo em ATR congelado, inclusive no último candle do prazo. |
| AE-06 | Continuação além do extremo do candidato, virada de sessão ou quebra da sequência de preço cancelam. Prazo esgotado expira. Igualdade com extremo não resolve. |
| AE-07 | Primeiro candidato por combinação preservado. Outro tipo/lado pode coexistir, e nova oportunidade pode ser aceita no candle de resolução. Eventos simultâneos combinam os marcadores e mantêm registros individuais. |
| AE-08 | Publicação após fechamento, com carimbos do candidato, do término e da publicação. Sem confirmação na barra em formação ou na própria barra candidata. |
| AE-09 | Reavaliação, recarga e Replay com histórico e parâmetros iguais reproduzem eventos sem duplicação. |
| AE-10 | Marcadores ABS/EXH C/V, verde abaixo para reação compradora e vermelho acima para vendedora. Ocultar box preserva sinais. |
| AE-11 | Box com candidatos ativos, cinco últimos eventos terminados, valores, carimbos, contexto e diagnóstico. Extração fiel da captura em dois zooms. |
| AE-12 | Alarme opcional e desligado por padrão, carga histórica silenciosa e no máximo um aviso por evento novo quando habilitado. |
| AE-13 | Compilação e homologação no Profit, com revisão, SHA-256, versão, módulo, ticker, período, parâmetros e evidências de histórico e Replay. |
| AE-14 | As fontes podem ser habilitadas independentemente nas oito combinações. Configuração ou dados específicos inválidos de uma fonte não bloqueiam as demais. O modo padrão mantém a regressão de agressão. |
| AE-15 | BOP ABS espelhada com força e avanço nos limites aprovados. BOP EXH espelhada com novo extremo, força anterior e enfraquecimento atual. A fonte opera mesmo sem dados de delta ou mediana. |
| AE-16 | A Weis Wave causal interna com período 3 calcula o saldo por onda de preço confirmada. WW ABS e EXH espelhadas somente publicam após onda concluída e reação observável dentro do prazo. O histórico, recarga e Replay reproduzem os resultados com os mesmos dados. |
| AE-17 | Coincidências de fontes agrupam marcadores e alertas de mesmo tipo e lado, com origem e métrica identificadas nos registros. Candidatos diferentes podem coexistir. |

[Especificação](spec.md) · [Plano original](https://chatgpt.com/space/page_a48708dc544481918073313ec5c457d1) · [Plano aprovado da evolução](plano-balanca-do-poder.md) · [Delta Efficiency](../delta-efficiency/prd.md) · [Motor histórico](../absorcao-exaustao/prd.md)
