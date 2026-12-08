# 02 — Compilar e validar a VWAP Bands no gráfico

Status: ready-for-human

Dependência: [01 — Conferir a âncora diária](01-conferir-sample-vwap.md).

[PRD](../prd.md) · [Especificação e amostras numéricas](../spec.md) · [Fonte NTSL](../../../src/indicadores/vwap-bands.ntsl)

## Aceitação

- [ ] **CA1.** Compilar como Estratégia de Indicadores, aplicar sobre os candles e conferir centro azul mais espesso, superiores vermelhas e inferiores verdes nos dois conjuntos. Conferir que cada conjunto aparece somente no pregão correspondente.
- [ ] **CA2.** Em 1 e 5 minutos, conferir a VWAP diária no mesmo candle. Comparar `DV = 0,50` e `DV = 1,00` no mesmo candle fechado. Os afastamentos dobram e o centro permanece igual. Com `DV = 0` e com um valor negativo, aparece apenas o centro.
- [ ] **CA3.** Em três pregões consecutivos, verificar o primeiro candle de cada pregão e a ausência de segmentos entre as últimas barras de um dia e as primeiras do seguinte. Repetir após recarregar o gráfico.
- [ ] **CA4.** Em pregão aberto, acompanhar dois instantes do mesmo candle e conferir o valor consolidado após o fechamento. Se usar o desvio por candle, calcular a dispersão ponderada pela quantidade em uma amostra a partir da abertura e conferir que a reavaliação do candle não duplica o peso.

Se a versão limitar estilos acima do plot 4, conferir a aparência nas propriedades do indicador. Registrar qualquer limitação de plotagem ou de atualização como falha do critério correspondente.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 da revisão inicial | `62e0c2bedd2018eac639e99be79d28fb409490d69dd1bff4c266aeb9a5e05385` |
| Versão do executável instalado | `5.0.4.43` |
| Versão usada na compilação, módulo e resultado | Pendentes |
| Cálculo a validar | Desvio por candle até concluir a tarefa 01 |

| Ativo, período, data e hora | DV | Centro e afastamentos esperados | Centro e afastamentos observados | Resultado |
| --- | --- | --- | --- | --- |
| Pendente | | | | |
