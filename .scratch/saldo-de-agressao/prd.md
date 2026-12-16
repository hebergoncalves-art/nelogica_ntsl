# PRD — Saldo de Agressão por Candle

## Objetivo

Ler o saldo de agressão em contratos no Profit Pro. O histograma fica em um painel abaixo do preço, alinhado aos candles. A altura mede a magnitude a partir de zero. A cor distingue o lado agressor e destaca quando o corpo do candle fecha na direção oposta ao saldo.

O saldo assinado e seu estado aparecem no painel. A leitura detalhada pode ser ligada para consultar candles históricos. O padrão usa barras fechadas, com atualização provisória opcional na barra em formação.

## Critérios de aceitação

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| SA-01 | Compra 150, venda 100, candle de alta | `+50` contratos, altura 50, cinza-claro, saldo comprador. |
| SA-02 | Compra 100, venda 150, candle de baixa | `−50` contratos, altura 50, roxo, saldo vendedor. |
| SA-03 | Compra 100, venda 150, candle de alta | `−50` contratos, altura 50, verde, divergência compradora. |
| SA-04 | Compra 150, venda 100, candle de baixa | `+50` contratos, altura 50, vermelho, divergência vendedora. |
| SA-05 | Doji com saldo `+50` ou `−50`. Compra e venda ambas 100. Compra 50 e venda 0. Compra e venda ambas 0 sem indicação de disponibilidade | Doji cinza-claro ou roxo. Igualdade com agressão válida marca `0` na base. Compra isolada dá `+50`. Dois zeros sem indicação geram lacuna e `Saldo indisponível` na leitura detalhada. |
| SA-06 | Saldo `+50` com a barra em formação cruzando a abertura | Com intrabar ligado, alterna provisoriamente entre cinza-claro e vermelho. Com intrabar desligado, a última barra aguarda a sucessora. No fechamento observável, o valor definitivo fica no candle original nos dois modos. |
| SA-07 | WINQ24 em 5 minutos em 05/07/2024, de 14h00 a 14h15 | A referência mostra `+2,05 mil` vermelho, `+12,83 mil` cinza-claro, `−17,26 mil` roxo e `−2,47 mil` roxo, em ordem cronológica. Validar paridade em contratos com o Footprint em histórico e replay usando um pregão recente se necessário. |

## Leitura de fluxo

Verde e vermelho destacam a divergência entre o corpo e o delta do mesmo candle. Para investigar possível absorção, observar onde a agressão se concentrou no Footprint, quanto o preço avançou e como reagiu nos candles seguintes. Níveis de liquidez, Volume Profile, intermercados e calendário macro ajudam a contextualizar a leitura. O cálculo usa apenas o candle e as agressões do ativo.

[Especificação](spec.md) · [Homologação da fonte](tasks/01-compilar-e-conferir-fonte.md) · [Homologação da tela](tasks/02-conferir-painel-e-replay.md)
