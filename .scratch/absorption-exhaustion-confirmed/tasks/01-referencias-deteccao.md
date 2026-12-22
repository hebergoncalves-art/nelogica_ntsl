# 01 — Referências e detecção

Status: validada localmente

Dependências: [PRD](../prd.md) e [spec](../spec.md).

- [x] AE-01 a AE-04. Validar dados, calcular referência por lado/faixa, ATR, contextos locais, ABS e EXH.
- [x] Exercitar casos espelhados e paridade ABS com Delta Efficiency.

## Evidência

- Fonte SHA-256: `670cf25e4f7d07a41bcea3a68e17f206b72109eee8f0260ce60b4096939d23ae`.
- Os grupos AE-01/02, AE-03 e AE-04 passam no simulador local. Conferem medianas par/ímpar, exclusão do 11º pregão e do pregão atual, dois lados, insuficiência de datas/amostras, ATR e gaps, paridade de candidatos ABS, espelhamento EXH, tick, desempate e limites de esforço.
- Os oito grupos de regressão do Delta Efficiency também passaram.
- Dados reais e compilação seguem na [tarefa 04](04-validar-fonte-profit.md).
