# 01 — Compilar e conferir as referências no Profit

Status: ready-for-human

Dependências: nenhuma.

- [ ] **DV-01.** No Editor de Estratégias, criar uma Estratégia de Indicadores chamada `Dk Variações`, colar o fonte, compilar e aplicar sobre o preço. Conferir as referências para os três valores de `Periodo` em datas em que os fechamentos anteriores sejam diferentes.
- [ ] **DV-01.** Conferir o primeiro candle e um posterior no mesmo ciclo. Usar uma abertura com gap, uma troca de mês, uma semana com feriado ou um fim de semana e um caso ao vivo. Comparar a referência ao fechamento da série diária, semanal ou mensal equivalente, com o mesmo ticker, sessão e ajustes. Recarregar e repetir.
- [ ] **DV-01 e DV-04.** Ligar `Diagnostico` e registrar a base e a data observada. Conferir também uma amostra com histórico insuficiente e o primeiro candle com base disponível. Registrar se a fonte nativa entrega a referência e a data sugerida pelo gráfico.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 | `031904e8df64dc2cbcd656436c40a73bb10ddffc1d32e394f98622321397ae0c` |
| Build, licença e compilação no Profit Pro | Pendente |
| Ativo, contrato ou série, ajustes e período gráfico | Pendente |
| Ciclo, data, horário, parâmetros, base esperada e observada | Pendente |

O verificador local confirmou a estrutura e o SHA-256. Os cenários com fechamentos nativos simulados passaram para os três ciclos, com virada, gap, dado tardio, reavaliação do candle e histórico parcial. A correspondência das funções nativas com as séries do terminal fica para esta tarefa.

[Fonte](../../../src/indicadores/dk-variacoes.ntsl) · [Especificação](../spec.md)
