# Especificação — Dk Variações

Estratégia de Indicadores para gráficos temporais intradiários em minutos, aplicada sobre o preço do ativo do gráfico. O ciclo de referência independe da duração do candle.

## Entradas

| Entrada | Padrão | Valores |
| --- | --- | --- |
| `Periodo` | `3` | `1` diário, `2` semanal, `3` mensal. |
| `Modo` | `1` | `1` grade, `2` percentual único. |
| `PassoPct`, `Quantidade` | `1,0`, `10` | No modo Grade, percentual positivo e de 1 a 10 pares, com `PassoPct × Quantidade < 100`. |
| `Pct` | `1,0` | No modo Único, percentual maior que zero e menor que 100. |
| `ExibirZero` | Sim | Mostra o zero e seu identificador na última barra. |
| `CorZero` | Fúcsia | Pode ser definida como branco nas propriedades. |
| `AlinharAoTick` | Não | Aplica a grade do tick do ativo apenas às coordenadas de desenho. |
| `Diagnostico` | Não | Registra referência e níveis no console de depuração quando o ciclo ou a disponibilidade muda. |

Entradas de um modo inativo são ignoradas. Período, modo, parâmetro ativo ou incremento inválido deixam a instância sem linhas e geram uma mensagem na última barra. Em outro tipo de gráfico, a mensagem indica o requisito de período em minutos.

## Referência e cálculo

- Identificar o ciclo pela data da barra. Usar a própria data no diário, a segunda-feira correspondente no semanal e o primeiro dia do mês no mensal.
- Consultar `CloseD(1)`, `CloseW(1)` ou `CloseM(1)` até obter preço positivo e válido para o ciclo. Fixar a primeira base válida. Em cada virada, descartar a base anterior. Se o dado ficar disponível com atraso, começar no candle de disponibilidade. A abertura do novo ciclo e as reavaliações do candle preservam a base capturada.
- Quando a última barra carregada do ciclo imediatamente anterior fornece o mesmo fechamento, exibir sua data como evidência no diagnóstico. Com histórico parcial ou preço divergente, manter a base nativa válida e indicar que a data de origem ainda precisa ser conferida. No ciclo diário, a data sugerida pelo gráfico exige conferência com a série diária, especialmente se houver lacunas de histórico.
- Para cada desvio `pct`, calcular `base × (1 + pct/100)` e `base × (1 − pct/100)`. Cada par usa a mesma base. Com alinhamento, arredondar para o múltiplo mais próximo do tick, com empate para cima. Manter os valores teóricos e plotados no diagnóstico, inclusive se dois níveis arredondados coincidirem.

## Desenho

- Alternar os conjuntos 1–21 e 22–42 por ciclo. Os deslocamentos dentro de cada conjunto são 0 para o zero, 1–10 para superiores e 11–20 para inferiores. Suprimir os slots inativos e os níveis ausentes com `NoPlot`.
- Mostrar bandas laranja com espessura 1 e zero com espessura 2. Identificar somente o zero no gráfico como `D 0%`, `S 0%` ou `M 0%`. Com o diagnóstico ligado, registrar a base e as bandas em texto, preservando os plots normais.
- Validar no terminal a transição e a visibilidade de um nível que ocupe apenas um candle. Se o build conectar os conjuntos ou ocultar a projeção de um candle, testar segmentos com coordenadas de preço iguais e limites no ciclo. A renderização é um critério do aceite.

## Casos de referência

| Entrada ou cenário | Resultado esperado |
| --- | --- |
| Base 144.095, modo Único de 1% | 145.535,95 e 142.654,05, com zero em 144.095. |
| Mesma base, grade padrão | 21 valores. O par de 10% vale 158.504,50 e 129.685,50. |
| Grade com quantidade 2 e zero oculto | Só quatro bandas. |
| Bases diária 101, semanal 103 e mensal 107, com 1% | Pares de 102,01/99,99, 104,03/101,97 e 108,07/105,93. |
| Base 100 e abertura 104 | Zero em 100. A projeção de 1% começa em 101 e 99. |
| Virada com base temporariamente ausente | Omitir os níveis até aparecer a primeira base válida do novo ciclo. |
| Tick de 5 e preço teórico 145.535,95 | Plot em 145.535 com alinhamento ligado. Um empate em 145.537,50 vai para 145.540. |
| Modo Único com `Pct=0` ou `Pct≥100`, ou grade com quantidade 0 ou 11 | Nenhum plot numérico e mensagem com a entrada inválida. |
| Três ciclos consecutivos, incluindo um de candle único | Dois conjuntos alternados, ausência de diagonais e visibilidade do nível em cada ciclo. Confirmar no terminal após recarga. |

[PRD](prd.md) · [Manual NTSL](https://ajuda.nelogica.com.br/hc/pt-br/articles/360046443212-Documenta%C3%A7%C3%A3o-NTSL-Compilado-de-fun%C3%A7%C3%B5es-e-instru%C3%A7%C3%B5es-de-usabilidade)
