# 03 — Detector de divergências e regressão WIN

Status: validada localmente

Dependências: [Plano aprovado](../plano-divergencias-winfut.md), [especificação](../spec.md).

## Aceite

- [x] COR-5. Testar e implementar pivôs próprios, platôs, pareamento temporal e referência estrutural, divergências regulares de alta e baixa e orientação das fontes inversas.
- [x] COR-6. Testar a independência das fontes visíveis, grupos, cesta e médias, a exclusão do retorno WIN e a habilitação por ativo, configuração e diagnóstico.
- [x] COR-7. Testar publicação somente após confirmação, valores de desenho, data/hora, interrupções de trecho e reavaliações. Verificar os plots existentes e os padrões por meio da regressão local.
- [x] Conferir estrutura e SHA-256 via `scripts/verificar-indicador.ps1`.

## Evidência

- Revisão em desenvolvimento sobre `184599a`.
- `./scripts/verificar-indicador.ps1 -Indicador correlacao`: estrutura conferida. SHA-256 inicial do fonte `6f08d0da4d7cf8880a224313b9df70401067202ada63b83a6356699913ddafaa`.
- `node scripts/testar-regressao-correlacao.cjs`: seis grupos passaram. O teste inicial de divergência baixista falhou no fonte anterior à implementação. A regressão executa o código NTSL por meio do interpretador local e simula cotações auxiliares, seleção de ticker, média e chamadas gráficas do Profit. Conferiu alta, baixa, platôs, tolerância e empates, referência estrutural, uso único, onze fontes em simultâneo, orientação inversa, visibilidade, média de 45/100, aquecimento, alteração de data, lacuna, reavaliação e configuração inválida.
- Todos os valores padrão declarados foram conferidos. As chamadas de plotagem do painel coincidiram com a chave de divergências ativada ou desativada nos casos sintéticos. A regressão de CVD existente também passou (16 grupos).
- A compilação NTSL, escala e renderização de segmentos simultâneos no Profit Pro permanecem na [tarefa 04](04-validar-divergencias-profit.md).

## Correção dos avisos do compilador

- A revisão inicial compilou no Profit, com avisos posicionais nas linhas 93 e 94. Substituídos os acessos diretos `Date[1]` e `Time[1]` pelas séries `dataBarra[1]` e `horaBarra[1]`, já capturadas antes dos blocos condicionais.
- Incluída uma asserção que detectou os acessos no fonte anterior; após a alteração, os seis grupos da regressão passaram novamente. SHA-256 atualizado `40b45280b6f5599142c9feaf94d6b2bf5d87c6ed68b763ea5ee48de70c18484c`.
- Recompilação da revisão corretiva pendente na tarefa 04.

## Correção da associação de pivôs estruturais

- A captura de 22/12/2026 contém `PeriodoPivo=3`, `ToleranciaBarras=6`, `MaxBarrasEntrePivos=60`, e ainda omite a aparente divergência da linha ciano. Em regressão, um topo interno do WIN consumiu o pivô da fonte e impediu a associação com a máxima estrutural posterior. O novo teste falhou na revisão anterior.
- Implementada a reassociação do último pivô da fonte sem sinal a um preço posterior mais extremo, quando dentro da janela e sem outra nova origem elegível. Comparar origens distintas e impedir publicação duplicada para o mesmo segundo pivô da fonte. O desenho anterior permanece causal e a latência de publicação é mantida.
- `node scripts/testar-regressao-correlacao.cjs`: oito grupos passaram. Inclui baixa e alta com pivô intermediário, ausência de duplicação quando já houve sinal, preferência por novo pivô da fonte, repetição de avaliações e todos os casos anteriores.
- `./scripts/verificar-indicador.ps1 -Indicador correlacao`: SHA-256 da nova revisão `0d8479658917c15347a32285a3f428a6724b925048146f57de04a8719cf18091`.

## Publicação antecipada e posição vertical do rótulo

- O operador confirmou que o sinal apareceu, mas tarde na queda, com configuração `3 4 60`. A espera simétrica exige oito candles após a origem do segundo pivô do preço.
- Nova entrada `ToleranciaPosterior(-1)` mantém a janela simétrica existente. Para antecipar no caso observado, usar `ToleranciaPosterior(0)` com a tolerância anterior desejada. O detector aceita somente pivôs da fonte anteriores ou simultâneos nesse perfil e publica quatro candles após a origem do segundo pivô do preço, com `PeriodoPivo(3)`.
- O rótulo continua ancorado no candle de publicação, agora com Y no segundo pivô da fonte, para permanecer na região do extremo mesmo que a linha já tenha recuado. A regressão falhou antes da correção e os nove grupos passaram depois dela, incluindo a nova janela, fonte anterior e posterior, posição do texto, reassociação estrutural, invalidade de parâmetro e os casos anteriores.
- `./scripts/verificar-indicador.ps1 -Indicador correlacao`: SHA-256 `8dc0329f4c09a4eee288fc5c56ac01c0d5c828d5607e5e8e8ee8e870922b9a27`.
