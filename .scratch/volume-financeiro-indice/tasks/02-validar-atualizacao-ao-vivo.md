# 02 — Conferir a atualização durante o candle

Status: ready-for-human

Dependência: [01 — Compilar e conferir o histórico](01-validar-compatibilidade-e-historico.md).

[PRD](../prd.md) · [Especificação](../spec.md) · [Fonte NTSL](../../../src/indicadores/volume-financeiro-indice.ntsl)

## Aceitação

- [ ] **CA4.** Em pregão ao vivo, abrir um gráfico de minutos com o histograma e acompanhar o **Financeiro** dos dois ativos no candle em formação. Registrar a soma observada em dois instantes do mesmo candle.
- [ ] **CA4.** Identificar um negócio do ativo auxiliar enquanto o financeiro do ativo do gráfico permanece igual. Verificar se o histograma incorpora essa atualização dentro do candle. Registrar como pendente se os negócios dos dois ativos não puderem ser distinguidos na observação.
- [ ] **CA3 e CA4.** Em uma janela em que o segundo ativo começa a negociar depois do primeiro, observar a lacuna inicial e a primeira soma válida dentro do mesmo candle.
- [ ] **CA4.** Após o fechamento, conferir a soma pelos dois candles fechados no mesmo horário.

## Evidência

Registrar SHA-256, versão e módulo do Profit, ativo do gráfico, período, parâmetros e data e hora de abertura do candle. Se a barra só atualizar depois de um novo negócio no ativo do gráfico, registrar esse comportamento na evidência.

| Instante | Financeiro mini (R$) | Financeiro cheio (R$) | Soma esperada (R$) | Plot observado (R$) |
| --- | ---: | ---: | ---: | ---: |
| Antes do negócio auxiliar | | | | |
| Após o negócio auxiliar | | | | |
| Após o fechamento | | | | |
