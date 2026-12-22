# 02 — Estados e publicação

Status: validada localmente

Dependência: [01](01-referencias-deteccao.md).

- [x] AE-05 a AE-09. Implementar os quatro candidatos, confirmação por reação, cancelamento, expiração, concorrência e publicação causal.
- [x] Conferir espelhamento, limites, sessão e lacunas, reavaliação e recarga.

## Evidência

- Fonte SHA-256: `670cf25e4f7d07a41bcea3a68e17f206b72109eee8f0260ce60b4096939d23ae`.
- Os grupos AE-03/05/08, AE-05/06, AE-07 e AE-08/09/10/11 passaram. Verificam reação mínima inclusiva, ATR congelado, confirmação no último candle do prazo, cancelamentos com motivos, reação com agressão ausente, expiração, primeiro candidato preservado, reabertura no candle de resolução, dois registros com marcador combinado e recarga sem duplicação.
- Replay do terminal e conferência dos carimbos reais seguem na [tarefa 05](05-validar-replay-painel.md).
