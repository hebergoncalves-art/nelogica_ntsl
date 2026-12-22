# 04 — Compilar e conferir os dados no Profit

Status: ready-for-human

Dependência: [03 — Histograma, telemetria e regressão completa](03-histograma-e-telemetria.md).

## Histórico de compilação

- Em 18/12/2026, a revisão `febc36f3f2fa915c5ba751302e48c0b11e22504c77212f10ce215d0fe8d66cc3` foi submetida ao Editor. O retorno inicial indicou erro de string e bloco incompleto na linha 97. Na tentativa seguinte, o compilador reportou `Parser[169,25]: Variável QUANTIDADE redeclarada`, `Parser[171,32]: Função ou variável inválida: Numero`, erros de tipo/string e ausência de `begin` na linha 180. A janela do Profit identificada na inspeção indicava Profit Pro 5.0.4.45.
- A nova revisão `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693` monta as linhas `REC` e `ANT` no bloco principal, eliminando o parâmetro conflitante e a chamada de função personalizada dentro de outra. Os nove grupos de regressão locais passaram novamente e o verificador estrutural confirmou o SHA-256. Compilação da nova revisão pendente de retorno do Editor.

## Aceite

- [ ] DPA-01 a DPA-07 e DPA-11. Compilar como Estratégia de Indicadores e aplicar em janela própria. Registrar revisão, SHA-256, versão do Profit, módulo e compilação.
- [ ] Em WIN de vencimento fixo, usar 1 e 5 minutos. Comparar compra e venda em dez candles de cada período com o Footprint em Quantidade, usando o mesmo contrato e filtros, incluindo candles comprados, vendidos e equilibrados. Registrar a unidade observada.
- [ ] Recalcular P, F, Q, dominância, dP, dCAD% e estado com as agressões das duas janelas, em pelo menos três pares de janelas por período. Incluir mudança de estado, lado vendedor e comprador, quando disponíveis. Conferir data, horário e limites. Em divergência, manter a tarefa pendente e registrar os valores e filtros.
- [ ] Conferir aquecimento, configuração inválida, período incompatível, virada de data e lacuna intradiária. Registrar casos observados e não reproduzidos.

## Evidência

| Campo | Registro |
| --- | --- |
| Revisão local de referência | Diretório de trabalho sobre `5ad6392` |
| SHA-256 do fonte conferido no repositório | `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693` |
| SHA-256 do fonte compilado no Profit | Pendente |
| Versão do Profit, módulo, compilação | Pendente |
| Ativo, período, data, parâmetros e filtros | Pendente |
| Agregados do Footprint e unidade | Pendente |

| Carimbo / período | Dados das duas janelas | Valores e estado esperados | Observado | Resultado |
| --- | --- | --- | --- | --- |
| Pendente | | | | |
