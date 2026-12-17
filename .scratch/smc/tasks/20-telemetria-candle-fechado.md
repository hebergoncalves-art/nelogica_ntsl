# 20 — Publicar a telemetria do candle fechado

Status: ready-for-human

- `T01` — verificar painel desativado, página padrão, virada de candle, ausência de contaminação por OHLC intrabar, recarga e lacuna de processamento.
- `T02` — verificar separação entre cruzamento legado, resolução tardia da qualificação e respectivas publicações. Cobrir pivô apenas provisório e `TARGET_NOT_PREKNOWN`.
- `T03` — verificar toque por pavio, fechamento acima/abaixo, igualdade, âncora inexistente, peso zero, primeiro valor e troca de âncora sem reprocessar comparações anteriores.
- `T04` — verificar conteúdo das páginas, fontes das zonas e de liquidez, paridade com painel desligado e ausência de telemetria nos modos 1–4.
- `T05` — reproduzir no simulador a restrição de escopo do Editor para constantes, parâmetros e variáveis usados dentro de funções NTSL.

Depende dos contratos de [fundação](08A-fundacao.md), [VWAPs](15-vwaps-ancoradas.md), [mapa](17-mapa-liquidez.md) e [qualidade de POIs](18-qualidade-poi.md).

## Evidência local

- Os cenários `T01` a `T04` passaram no simulador. A revisão preservou a sequência de publicação, os desenhos existentes nos modos 0–4 e a VWAP disponível no candle avaliado. O teste incluiu toque exato com preço fracionário e fechamentos que terminam do outro lado do pavio.
- `node scripts/testar-regressao-smc.cjs` aprovou os 114 cenários na revisão que moveu a formatação de estados para o escopo principal. A variante Indicador também passou nos cenários `T02`, `T03` e `T05`.
- `./scripts/verificar-indicador.ps1 -Indicador smc` registrou o SHA-256 `26ea8fc3efa93e431c5ac68a035baa86dedb0be8cf9ccc623416fda30f17dbb2`.
- A compilação, a legibilidade e a vida útil dos textos no Replay serão registradas na [tarefa 21](21-validar-telemetria-profit.md).
