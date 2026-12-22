# 02 — Classificação híbrida e evolução causal

Status: validada localmente

Dependência: [01 — Janelas, pressão, cadência e persistência](01-janelas-e-persistencia.md).

## Aceite

- [x] DPA-03 a DPA-05 e DPA-08. Implementar precedência de estados, três variações orientadas e matriz híbrida. Colocar no teste cada ramo da matriz e seus espelhos vendedores, com as expectativas calculadas antes da implementação.
- [x] Usar a janela anterior com três candles 65/35 (P=+30%, F=+30) e a janela recente com três candles iguais aos pares abaixo. Todos os exemplos mantêm dominância compradora.

| Compra/venda recente | P / F | dP / dCAD% | Estado |
| --- | --- | --- | --- |
| 75/25 | +50% / +50 | +20 / +66,666…% | ACEL_CONF |
| 45/15 | +50% / +30 | +20 / 0% | ACEL_PARC |
| 78/42 | +30% / +36 | 0 / +20% | ACEL_PARC |
| 65/35 | +30% / +30 | 0 / 0% | ESTAVEL |
| 60/40 | +20% / +20 | −10 / −33,333…% | DESAC_CONF |
| 90/60 | +20% / +30 | −10 / 0% | DESAC_PARC |
| 52/28 | +30% / +24 | 0 / −20% | DESAC_PARC |
| 30/10 | +50% / +20 | +20 / −33,333…% | DIVERGENCIA |
| 120/80 | +20% / +40 | −10 / +33,333…% | DIVERGENCIA |

- [x] Testar o caso DPA-04, limiares imediatamente abaixo/acima, `INICIO`, `INVERSAO`, `PERDA_PERSISTENCIA`, `SEM_PERSISTENCIA` e ausência de segunda janela. Conferir variações em `NA` quando a dominância não é igual.
- [x] Reavaliar as mesmas barras, simular ticks de alteração da barra em formação e recarregar a mesma série. Os resultados fechados devem permanecer idênticos para dados iguais.

## Evidência

- Fonte SHA-256: `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693`.
- Revisão em desenvolvimento sobre `5ad6392`.
- `node scripts/testar-regressao-delta-persistence-acceleration.cjs`: passou os nove grupos. As nove células da matriz passaram nos dois lados, inclusive o exemplo DPA-04 (−10 p.p., +50%, `DIVERGENCIA`), igualdade e valores imediatamente ao redor dos limiares. Início, inversão, perda, ausência de persistência e Replay simulado também passaram.
- Conferência do processamento real e dos estados em histórico e Replay aguardam [04](04-validar-fonte-profit.md) e [05](05-validar-replay-painel.md).
