# 10 — Validação local e revisão BOP

Status: validada localmente

Dependências: [07](07-leitura-nativa-bop.md), [08](08-qualificacao-bop.md) e [09](09-telemetria-marcadores-bop.md).

## Aceite

- [x] Executar a regressão completa, registrar resultados dos critérios locais, revisar alterações e verificar o SHA-256 do fonte.

## Evidência

- Data: 21/12/2026.
- Fonte SHA-256: `8ac95363e3c2e8f915b7ae6a1728af122c06d8edd3fcf8207ebd898532c8f9fb`.
- Regressão SHA-256: `7dd6ececbf2ca18d9fcd9b499342aa0f0cad803c0f1417d3ae65f6c505cc4b6a`.
- `node scripts/testar-regressao-delta-persistence-acceleration.cjs`: 17 grupos aprovados, incluindo os 9 originais e 8 complementares, DPA-BOP-01 a 18.
- `./scripts/verificar-indicador.ps1 -Indicador delta-persistence-acceleration`: aprovado.
- Regressões relacionadas aprovadas: Absorption & Exhaustion (20 grupos), CVD Divergence (16 grupos) e Delta Efficiency (8 grupos).

O interpretador local valida a lógica NTSL implementada e as chamadas de apresentação, com BOP nativo simulado. DPA-BOP-19 e DPA-BOP-20 dependem, respectivamente, da compilação, conferência no Profit e comparação histórica. Permanecem pendentes em [11](11-homologar-bop-profit.md) e [12](12-calibrar-bop.md).
