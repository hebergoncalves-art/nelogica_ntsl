# PRD — Delta Efficiency

## Objetivo

Medir o deslocamento produzido pela agressão líquida, proporcionalmente ao esforço agressor habitual e à volatilidade. Exibir um histograma em janela própria do Profit Pro e uma telemetria legível por um agente de IA em capturas de tela. A primeira homologação usa WIN em 1 e 5 minutos.

## Critérios de aceitação

Nos exemplos DE-01 a DE-06, a mediana histórica do mesmo lado é 5.000 contratos, o ATR anterior é 100 pontos e os demais parâmetros são os padrões. O deslocamento é fechamento menos abertura.

| Caso | Compra / venda | Deslocamento | Resultado esperado |
| --- | ---: | ---: | --- |
| DE-01 | 20.000 / 10.000 | +150 | Delta +10.000, Delta% +33,33, intensidade 2,000, eficiência +0,750, `ALTA`, verde, `ABS=NAO`. |
| DE-02 | 10.000 / 20.000 | −150 | Delta −10.000, Delta% −33,33, intensidade 2,000, eficiência +0,750, `ALTA`, vermelho, `ABS=NAO`. |
| DE-03 | 20.000 / 10.000 | +30 | Eficiência +0,150, `BAIXA`, verde, `ABS=SIM`. |
| DE-04 | 20.000 / 10.000 | −30 | Eficiência −0,150, `DIVERGENCIA`, verde abaixo de zero, `ABS=SIM`. |
| DE-05 | 20.000 / 10.000 | 0 | Eficiência 0, `BAIXA`, verde na base, `ABS=SIM`. Com compra e venda iguais e positivas, `NEUTRO`, cinza, eficiência e absorção `NA`. |
| DE-06 | 5.250 / 4.750 | +100 | Delta +500, Delta% +5,00, intensidade 0,100, `PRESSAO_BAIXA`, eficiência e absorção `NA`. |
| DE-07 | Histórico insuficiente, ambos os lados zerados, OHLC inválido, ATR zero, parâmetro inválido ou período incompatível | — | Série de eficiência suprimida, motivo explícito, campos indisponíveis em `NA`. |
| DE-08 | Amostras válidas nos dez pregões anteriores, com deltas extremos no dia corrente ou em horários distintos | — | A referência usa apenas a mesma faixa de 30 minutos e o mesmo sinal do delta. Exigir cinco datas e vinte amostras por lado. Mediana e contagens estáveis na barra fechada. |
| DE-09 | Candle em formação, transição, recarga e replay | — | Sem histograma provisório. Cinco linhas referem-se aos últimos candles fechados, no máximo uma linha por candle, com data/hora da abertura. O estado confirmado não muda durante os ticks do candle seguinte. |
| DE-10 | Painel habilitado e oculto, zoom e captura de tela | — | O painel permite ler ativo, período, data/hora, fechamento, lado, delta, Delta%, intensidade, deslocamento/ATR, eficiência, estado, possível absorção e diagnóstico do último candle. Ocultá-lo preserva o histograma. |
| DE-11 | Primeiro candle da sessão com gap noturno e lacuna intradiária | — | ATR de referência contínuo entre pregões, excluindo o gap do TR da abertura. Lacuna intradiária ou OHLC inválido interrompe o aquecimento do ATR. |

O campo `ABS` representa uma hipótese de absorção baseada em esforço e deslocamento do mesmo candle. Os limites são iniciais e serão calibrados em histórico e replay.

[Especificação](spec.md) · [Validação de fonte](tasks/02-validar-fonte-profit.md) · [Validação do painel](tasks/03-validar-painel-replay.md)
