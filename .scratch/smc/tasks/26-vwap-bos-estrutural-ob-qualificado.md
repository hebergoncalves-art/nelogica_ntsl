# 26 — Implementar VWAP BOS estrutural e VWAPs de OB swing qualificado

Status: ready-for-human

- [x] Selecionar ambos os modos BOS e preservar o modo original por padrão.
- [x] Verificar alta/baixa, qualificação tardia com extremo congelado, extremo ainda não confirmado, empate e ausência de repaint.
- [x] Implementar filtro de OB swing com os limiares aprovados, associação causal e alternativa por volume ou captura. Verificar origem, múltiplas linhas, interrupção, exclusão e independência de visibilidade.
- [x] Executar regressão SMC e verificação estrutural do fonte. Registrar SHA-256 para a tarefa 27.

## Evidência local

- `node scripts/testar-regressao-smc.cjs` aprovou os 122 cenários. V06 verifica o BOS de ambos os sentidos, o empate de extremos, os deslocamentos rápidos, a qualificação tardia e a paridade do modo anterior. V07 e V08 cobrem a qualificação de OB, a alternativa de captura, múltiplas linhas, a interrupção e a recuperação da seleção. V09 executa o detector nativo em 600 candles OHLC, produzindo 158 pontos de VWAP OB associados a rupturas qualificadas, com resultados idênticos em recarga.
- `./scripts/verificar-indicador.ps1 -Indicador smc` concluiu a verificação estrutural. SHA-256 `da61cf8a7669743155d65d62067b0da22e0ef87a4a685f47d8ae7ace613951c6`.
- Compilação, renderização dos novos plots e Replay no Profit aguardam a [tarefa 27](27-validar-vwap-estrutural-profit.md).
