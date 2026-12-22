# 01 — Detecção de divergências e regressão local

Status: validada localmente

Dependências: [PRD](../prd.md) e [spec](../spec.md).

## Aceite

- [x] CVD-01 a CVD-06. Implementar confirmação, associação temporal, ordenação, fronteiras de trecho, simetria opcional e publicação causal.
- [x] CVD-07. Implementar as duas escalas e conferir linhas e marcadores no simulador NTSL local.
- [x] Executar regressão e `./scripts/verificar-indicador.ps1 -Indicador cvd-divergence`. Registrar resultados e SHA-256.

## Evidência

- Revisão em desenvolvimento sobre `5ad6392`.
- SHA-256 do fonte `20aac63b78e7331439876619739ca955f1121117b54877a8fb54b4f1556bb74a`.
- `node scripts/testar-regressao-cvd-divergence.cjs` passou sete grupos. Cobertura dos pivôs deslocados nos dois sentidos, tolerância zero e máxima, empate de distâncias, extremos iguais, consumo único, interrupção e retomada da sequência de pares, CVD negativo, espelho altista, distância inclusiva, lacunas, dados e configuração inválidos, períodos 1 e 5 minutos, pivô de 20 barras, latência, reavaliação e recarga, modos de gráfico e seleção de unidade.
- A regressão executa o fonte NTSL pelo simulador do projeto com valores sintéticos de `AccAgressSaldo`. A compilação e a paridade real são verificadas na [tarefa 02](02-validar-fonte-e-cvd-nativo.md).
