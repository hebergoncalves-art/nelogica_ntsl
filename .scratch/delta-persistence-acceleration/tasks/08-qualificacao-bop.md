# 08 — Qualificar estados da DPA por BOP e preço

Status: validada localmente

Dependência: [07](07-leitura-nativa-bop.md).

## Aceite

- [x] DPA-BOP-01 a 13 e 15. Implementar as duas matrizes de confirmação, todas as famílias, espelhamento e indisponibilidade. Conferir exemplos e preservação do estado original.

## Evidência

Regressão local aprovada em 21/12/2026, incluindo os dez casos numéricos do plano, nove combinações de confirmação direcional para cada família e lado, quatro combinações de perda/desaceleração, início, ausência de dominância, divergência interna e inversão já antecipada pelo BOP. Os estados primários conferidos permanecem os da DPA. O BOP não indisponibiliza as métricas primárias válidas.
