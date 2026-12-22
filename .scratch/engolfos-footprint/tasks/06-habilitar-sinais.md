# 06 — Habilitação independente dos sinais

Status: validada localmente

Dependência: [04 — Evoluir a regra](04-implementar-price-action.md).

- [x] Adicionar 14 parâmetros booleanos individuais, inicialmente ligados, aplicáveis aos dois lados de cada classe.
- [x] Excluir classes desativadas da prioridade, do conflito, da confluência por classe, da pintura e do alarme. Preservar os demais sinais independentes e a confirmação alternativa pelo fluxo.
- [x] Executar a regressão PA-11 para as 14 classes, compra e venda, com cor personalizada, coincidências e alarme exportado.

## Evidência local

- Fonte `dd513297a9ebe62a519020f6e9f588538d7b62a2a70dcd579bb59b9ab9926c2c`.
- Alarme exportado `9b59f264f00e73f60aeedf45eb853f259672bc8d10bd57f739e076e867d41acf`.
- PA-01 a PA-11 passaram no simulador NTSL, incluindo os testes isolados nos dois lados e equivalência do alarme. Verificação estrutural passou.

[Homologação no Profit](05-validar-price-action-profit.md).
