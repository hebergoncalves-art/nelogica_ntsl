# 05 — Homologar a Regra de Coloração evoluída no Profit

Status: ready-for-human

Dependência: [07 — Selecionar os sinais](07-selecionar-sinais.md), revisão posterior às tarefas 04 e 06.

## Aceite

- [ ] Compilar como Regra de Coloração no Editor de Estratégias. Aplicar ao gráfico de WIN com candles de cinco minutos e vencimento definido.
- [ ] Conferir PA-01 e PA-05 com OHLC e ambos os lados. Nos dois modos do Drible da Vaca, confirmar que alta gera venda e baixa gera compra. Conferir as sequências dos sinais retirados (PA-02, PA-03, PA-04 e PA-06) sem publicação dessas classes.
- [ ] Conferir PA-07 a PA-09 com a tabela de cores, rótulos, sinal com `+`, conflito e desativação individual. Comprovar que `PlotText` é renderizado na própria regra de coloração.
- [ ] Conferir PA-10, sinais anteriores ENG-01 a ENG-15, recarga, viradas, lacunas e histórico/replay. Se usar estratégia de alarme, confirmar que conflito não gera alerta direcional.
- [ ] Conferir PA-11 com `Habilitar<Classe> = True` e `False` para os sete padrões restantes, incluindo alteração de prioridades e conflitos após a desativação.
- [ ] Conferir PA-12 em gráficos de 1, 5 e 15 minutos. TRI e DPD somente em cinco minutos. Conferir que os outros cinco sinais podem qualificar em todos os períodos de minutos.

| Campo | Evidência |
| --- | --- |
| SHA-256 local | `62966289f9c6ca3c42603dd118945e3e584d7cb75cc543f478122b896d6f1935` |
| SHA-256 utilizado no Profit | Pendente |
| Versão do Profit e módulo | Pendente |
| Contrato, período e parâmetros | Pendente |
| Compilação | Pendente |
| PA-01 a PA-12, horário, esperado e observado | Pendente |
| ENG-01 a ENG-15, horário, esperado e observado | Pendente |
