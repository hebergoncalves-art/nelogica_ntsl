# 01 — Conferir integração e regressões locais

Status: validada localmente

Dependências: nenhuma.

- **CA1.** Comparar os desenhos com a revisão SMC anterior usando a camada desligada.
- **CA2 a CA5.** Executar casos espelhados, confirmação sem repetição, continuidade, exaustão sem reação, referência insuficiente, prioridade entre regiões e alarme independente com carga silenciosa.
- Rodar `./scripts/verificar-indicador.ps1 -Indicador smc` e `node scripts/testar-regressao-smc.cjs`. Registrar o resultado e a revisão.

## Evidência

- SHA-256: `8ef3f1ff8434cbafb683313a3d89e29098d518424ece1c762d2d4d24581cb731`.
- O verificador estrutural e a suíte completa passaram. O AE05 confere alarme desligado, carga silenciosa, alertas de ABS e EXH nos dois sentidos na primeira barra nova e ausência de repetição. O AE06 confere percentis, candidatos exclusivos de perfis mais permissivos e prazos inclusivos. A compilação, as séries reais e a entrega da notificação ficam na [tarefa 02](02-validar-profit.md).
