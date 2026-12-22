# 03 — Validar sinais no gráfico e no Replay

Status: ready-for-human

Dependência: [02 — Compilar e conferir a série CVD](02-validar-fonte-e-cvd-nativo.md).

A homologação da revisão atual, que inclui RSI e BOP, é acompanhada na [tarefa 06](06-homologar-fontes-no-profit.md).

## Aceite

- [ ] CVD-01 a CVD-05. Conferir pivôs independentes, pares nas duas escalas, divergência baixista, espelho altista opcional, tolerância, empates, distância máxima e virada de sessão.
- [ ] CVD-06. Pausar o Replay antes da confirmação. Avançar até a última barra fechada completar a janela de pareamento. Verificar ausência antecipada e presença de marcador e linha na publicação.
- [ ] CVD-07. Conferir legibilidade, ancoragem das linhas nas escalas e permanência dos marcadores quando `MostrarLinhas=False`. Comparar recarga com Replay sem duplicação visual.
- [ ] CVD-08. Registrar revisão, SHA-256, versão Profit, ativo, período, parâmetros e evidências. Identificar casos que não puderam ser reproduzidos.
- [ ] CVD-09 a CVD-11. Comparar os modos estrutural e consecutivo na região da captura original, com pivôs de 3 barras, tolerância de 2 e janela de 60. Confirmar a publicação após 6 barras da origem do segundo topo. Ativar diagnóstico para conferir as referências e confrontar o CVD com o nativo.

| Caso / data / hora | Esperado | Observado | Resultado |
| --- | --- | --- | --- |
| Pendente | | | |
