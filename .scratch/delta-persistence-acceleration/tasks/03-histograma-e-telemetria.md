# 03 — Histograma, telemetria e regressão completa

Status: validada localmente

Dependências: [01](01-janelas-e-persistencia.md) e [02](02-classificacao-hibrida.md).

## Aceite

- [x] DPA-08, DPA-09 e DPA-10. Desenhar histograma assinado, linha zero, ponto de neutralidade, cores por estado, lacunas e publicação após fechamento. Verificar as saídas de plot com os exemplos de 01 e 02.
- [x] Implementar box de cinco candles fechados com cabeçalho, campos fixos, diagnóstico e parâmetros. Conferir carimbos, sinais, formatação, `NA`, `SEM_HISTORICO`, ordem das linhas e dados indisponíveis sem reutilização indevida de valores antigos.
- [x] Exercitar modo alternativo de desenho, fonte, recuo, ocultação do box e atualização dos registros no interpretador local. Conferir que o box oculto preserva o histograma e que a barra atual não publica resultado provisório.
- [x] Executar `node scripts/testar-regressao-delta-persistence-acceleration.cjs` e `./scripts/verificar-indicador.ps1 -Indicador delta-persistence-acceleration`. Registrar resultados e SHA-256.

## Evidência

- Fonte SHA-256: `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693`.
- Regressão SHA-256: `46df5b7f4b2c44101e58afaa7e7016f510937055c3927f293084d67286c0ba9b`.
- Revisão em desenvolvimento sobre `5ad6392`. Verificação em 18/12/2026.
- `node scripts/testar-regressao-delta-persistence-acceleration.cjs`: 9 grupos aprovados, incluindo as chamadas de histograma, cores, ponto no zero, ocultação e modos de box, cinco registros fechados e as quatro linhas auxiliares.
- `./scripts/verificar-indicador.ps1 -Indicador delta-persistence-acceleration`: concluído, SHA-256 conforme acima.
- Regressões de referência `testar-regressao-delta-efficiency.cjs` e `testar-regressao-absorption-exhaustion-confirmed.cjs`: 8 grupos aprovados em cada uma.
- Capturas reais, leitura visual por IA, atualização das linhas e calibração aguardam [05](05-validar-replay-painel.md).
