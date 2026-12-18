# 22 — Compactar a telemetria e os rótulos do SMC

Status: ready-for-human

Depende da [telemetria do candle fechado](20-telemetria-candle-fechado.md). A conferência em tela está na [tarefa 23](23-validar-legibilidade-profit.md).

- `T06` — Fonte padrão 10, valores 8, 10 e 16 aplicados ao desenho e saturação fora de 8 a 28.
- `T01` a `T05` — Resumo estável de até oito linhas, visibilidade restrita ao modo 0, páginas detalhadas, captura com ID e preço, recarga, lacuna, relações VWAP e escopo de funções NTSL. Com horários repetidos, conferir a anotação de candle usada como alternativa ao segmento.
- `T07` — Rótulos compactos de qualidade, um rótulo de liquidez na faixa de preços próxima, legendas completas sob demanda e paridade da geometria.
- `T08` — Rupturas simultâneas de swing e interna nos dois sentidos conservam os dois marcadores. No modo compacto, posicionar o marcador interno fora do corpo do candle.

## Evidência local

- A primeira execução de `T06` recebeu fonte 14 com a entrada 8 devido ao mínimo antigo. A revisão passou nos 117 cenários de `node scripts/testar-regressao-smc.cjs`.
- O verificador de estrutura registrou o SHA-256 `4dc85c10a2dd160b840b253ad1ea3f56b6ce873769fb96a1504be966fb863036` para o fonte.
- A versão exportada como Indicador registrou o SHA-256 `e4dab4749aa2544c6779ded175d44bb6a6f361ed3d4afe8a82b35f1aab26f476`. A variante passou em `T01` a `T08` no simulador.

## Revisão r2

- O Profit reportou `Argument out of range` na linha 8596 da primeira variante. A r2 prepara os textos no bloco de desenho. `T09` cobre o nível ativo antes e depois da primeira visita nos dois modos de legenda.
- Os 118 cenários da regressão passaram. O simulador comparou os desenhos das duas variantes exportadas em 1.700 avaliações de candle e obteve os mesmos resultados. O reteste da falha no Profit e os hashes da r2 constam da [tarefa 23](23-validar-legibilidade-profit.md#reteste-do-erro-na-linha-8596).
