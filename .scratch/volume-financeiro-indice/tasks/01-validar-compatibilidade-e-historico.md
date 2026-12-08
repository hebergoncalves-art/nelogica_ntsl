# 01 — Compilar e conferir o histórico no Profit Pro

Status: ready-for-human

Dependências: nenhuma.

[PRD](../prd.md) · [Especificação](../spec.md) · [Fonte NTSL](../../../src/indicadores/volume-financeiro-indice.ntsl)

## Aceitação

- [ ] **CA1.** Criar uma Estratégia de Indicadores chamada `Volume Financeiro WIN + IND`, colar o fonte e compilar. Confirmar que `Mini` e `Cheio` aparecem como seletores nativos com os padrões previstos.
- [ ] **CA2.** Inserir o indicador em uma nova janela abaixo dos preços. Em 1 e 5 minutos, comparar, por data e hora de abertura, três candles fechados com o campo **Financeiro** dos gráficos individuais. Repetir após selecionar contratos de um mesmo vencimento. O histograma deve ter uma série branca e o total deve coincidir na precisão exibida.
- [ ] **CA3.** Conferir um intervalo em que o candle do gráfico existe e falta o candle correspondente de um dos ativos. Procurar um trecho antes da primeira negociação do contrato escolhido. A barra deve ficar em branco, mesmo se houver volume anterior disponível. Se houver um candle presente com financeiro zero, conferir se a barra mostra o valor do outro ativo.
- [ ] **CA3.** Selecionar o mesmo ticker em ambos os campos e verificar a ausência de barras. Voltar a dois tickers diferentes e conferir a retomada. Em um gráfico diário ou Renko, verificar a ausência de barras.

Se a compilação ou a conferência dos horários falhar, registrar as linhas e mensagens do Editor e os ativos e períodos que reproduzem o problema. A primeira revisão apresentou erro de sintaxe no Editor, com marcação em `GraphicInterval` e em `Mini.Date`. A revisão atual usa `GraphicInterval()` e as séries `Close` e `Volume`. Se o Profit repetir uma barra auxiliar antiga em um intervalo sem negócios, o teste do fechamento não detectará o descompasso. Registrar esse caso como falha de CA3.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte | `755cefe47002259a06dab490c2baa76b4f4d4f1e40ad61b2f244b4d33c9689bb` |
| Versão do executável instalado | `5.0.4.43` |
| Versão e módulo mostrados no Profit | Pendente |
| Compilação e seletores | Pendentes |
| Ativo do gráfico, datas e períodos | Pendentes |
| Lacuna, zero, tickers iguais e gráfico fora de escopo | Pendentes |

Preencher três linhas por combinação de período e par de ativos.

| Data e hora | Período | Mini | Cheio | Financeiro mini (R$) | Financeiro cheio (R$) | Soma esperada (R$) | Plot observado (R$) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Pendente | | | | | | | |
