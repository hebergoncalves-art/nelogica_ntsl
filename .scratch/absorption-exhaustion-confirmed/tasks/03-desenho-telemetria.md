# 03 — Marcadores, telemetria e regressão

Status: validada localmente

Dependência: [02](02-estados-publicacao.md).

- [x] AE-10 a AE-12. Desenhar marcadores, box opcional e alarme idempotente.
- [x] Executar `node scripts/testar-regressao-absorption-exhaustion-confirmed.cjs` e `./scripts/verificar-indicador.ps1 -Indicador absorption-exhaustion-confirmed`. Registrar resultados e SHA-256.

## Evidência

- Fonte SHA-256: `670cf25e4f7d07a41bcea3a68e17f206b72109eee8f0260ce60b4096939d23ae`.
- Verificador de estrutura: passou.
- Regressão do indicador: oito grupos passaram através das chamadas de desenho e alerta do simulador, incluindo painel oculto, modos de desenho com os mesmos textos, campos ausentes com `NA`, cinco últimos eventos, marcadores opcionais, carga silenciosa e alarme único por evento.
- As suítes existentes de Delta Efficiency e SMC também concluíram com código de saída 0.
- A homologação de posição, legibilidade em capturas de tela, alertas e compilação ocorre no Profit nas [tarefas 04](04-validar-fonte-profit.md) e [05](05-validar-replay-painel.md).
