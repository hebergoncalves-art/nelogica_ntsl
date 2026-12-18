# 01 — Implementar cálculo e telemetria

Status: validada localmente

## Aceite

- [x] Implementar o fonte conforme a especificação, com os estados, filtros, referência histórica e cálculos de DE-01 a DE-08 e DE-11.
- [x] Implementar publicação e cinco linhas de candles fechados (DE-09 e DE-10).
- [x] Executar os casos sintéticos através da saída do indicador e o verificador local. Registrar a revisão e os resultados.

## Evidência

- SHA-256 do fonte: `273cf07c1dd76aaf3bbc91f5e8649bd4a8ebde1b6a88ac636f00e9867325f701`.
- `./scripts/verificar-indicador.ps1 -Indicador delta-efficiency`: passou.
- `node scripts/testar-regressao-delta-efficiency.cjs`: oito grupos passaram, incluindo simetria, doji, pressão insuficiente, limites inclusivos, mediana par/ímpar, segregação por lado e horário, exclusão do 11º pregão, dois períodos, lacunas, recarga, repetição de avaliação e paridade lógica dos modos de painel. O script reutiliza o interpretador NTSL local do repositório com agressões simuladas e observa as chamadas de plotagem e os textos.
- A compilação, a paridade dos dados com o Footprint, o comportamento visual e a extração da captura de tela permanecem nas tarefas humanas. O simulador local não executa o terminal nem testa a escala automática do Profit.

[PRD](../prd.md) · [Spec](../spec.md)
