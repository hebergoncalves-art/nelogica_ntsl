# 02 — Compilar e conferir a fonte no Profit

Status: ready-for-human

Dependência: [01 — Implementar cálculo e telemetria](01-implementar-calculo-painel.md).

## Aceite

- [ ] Colar o fonte como Estratégia de Indicadores, compilar e inserir em nova janela. Registrar a versão do Profit, módulo, SHA-256 e resultado da compilação.
- [ ] Em WIN de vencimento fixo, usar 1 e 5 minutos, com pelo menos dez pregões anteriores disponíveis. Comparar compra, venda, saldo e Delta% em dez candles de cada período com o Footprint em Quantidade, usando o mesmo contrato e filtros. Conferir o histórico normal e replay. Em divergência, registrar os filtros, valores e data/hora e manter a tarefa pendente.
- [ ] Conferir DE-01 a DE-08 e DE-11 com dados reproduzíveis. Selecionar faixas com pelo menos cinco datas e vinte amostras de cada lado, recomputar a mediana de cada lado e o ATR anterior, e comparar os valores apresentados. Testar parâmetros inválidos, gráfico incompatível e mudança de sessão.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 conferido no repositório | `273cf07c1dd76aaf3bbc91f5e8649bd4a8ebde1b6a88ac636f00e9867325f701` |
| SHA-256 do fonte compilado | Pendente |
| Versão do Profit e módulo | Pendente |
| Compilação | Pendente |
| Ativo, período, data e parâmetros | Pendente |

| Candle | Compra / venda / delta | Mediana / ATR | Intensidade / eficiência esperadas | Observado | Resultado |
| --- | --- | --- | --- | --- | --- |
| Pendente | | | | | |
