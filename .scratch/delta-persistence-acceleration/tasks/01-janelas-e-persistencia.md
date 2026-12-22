# 01 — Janelas, pressão, cadência e persistência

Status: validada localmente

Dependências: [PRD](../prd.md) e [spec](../spec.md).

## Aceite

- [x] DPA-01, DPA-02, DPA-06 e DPA-07. Criar fonte independente. Implementar validação, sequência causal, duas janelas, métricas, dominâncias e aquecimento.
- [x] Definir casos sintéticos e resultados esperados antes de cada implementação. Exercitar a interface do indicador pelo interpretador existente e preparar exposição dos dados necessários ao diagnóstico.
- [x] Conferir os seguintes exemplos com N=3, incluindo o conjunto espelhado.

| Compra/venda dos três candles (cada par) | S / T | P / F | Q / DOM |
| --- | --- | --- | --- |
| 65/35, 65/35, 65/35 | +90 / 300 | +30% / +30 | 100% / C |
| 75/25, 75/25, 50/50 | +100 / 300 | +33,333…% / +33,333… | 66,666…% / C |
| 200/0, 0/20, 0/20 | +160 / 240 | +66,666…% / +53,333… | 33,333…% / MISTA |
| 75/25, 25/75, 50/50 | 0 / 300 | 0% / 0 | NA / NEUTRA |
| 52/48, 52/48, 52/48 | +12 / 300 | +4% / +4 | 100% / MISTA |

Com N=5, três candles de 90/10 e dois de 15/85 produzem S=+100, T=500, P=+20%, F=+20 e Q=60%, com dominância C exatamente nos dois limiares de persistência. Conferir o espelho vendedor.

- [x] Testar compra e venda zeradas, lado único, dado negativo, horário inválido, lacuna, virada de sessão, parâmetros inválidos, período incompatível, limites N=2 e N=50, deslocamento das janelas e histórico insuficiente. Conferir que o candle válido após a quebra inicia uma nova sequência. Testar limite de pressão e persistência inclusivos.

## Evidência

- Fonte SHA-256: `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693`.
- Revisão em desenvolvimento sobre `5ad6392`, fonte ainda no diretório de trabalho.
- `node scripts/testar-regressao-delta-persistence-acceleration.cjs`: passou os nove grupos, incluindo agregados e espelhamento, maioria, neutralidade, limiares inclusivos, aquecimento, sessão, lacunas, dados e configuração inválidos, N=2 e N=50.
- Compilação e paridade das agressões com os dados do Profit aguardam [04](04-validar-fonte-profit.md).
