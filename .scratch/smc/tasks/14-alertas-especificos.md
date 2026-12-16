# 14 — Alertar CHoCH interno, BOS interno e Unicorn

Status: ready-for-human

## Aceitação

- [x] No simulador, cada opção dispara somente para seu tipo de sinal, nos dois sentidos, com o desenho correspondente oculto. Com as três opções desligadas, permanece o comportamento anterior.
- [x] No simulador, o alerta ocorre no candle seguinte à confirmação, uma vez por evento, sem aviso na carga. Unicorn continua coberto por `AlertasSMC` e dispara uma vez quando ambos estão ativos.
- [ ] Compilar no Profit e conferir os disparos em Replay, isolando cada opção com `AlertasSMC=False` e `AlertasFVG=False`. Registrar revisão, versão do Profit, ativo, período, parâmetros, resultados esperados e observados.

## Evidência local

A suíte `node scripts/testar-regressao-smc.cjs` aprovou os 99 cenários, incluindo O01 e O02 para os alertas específicos. A exportação de Alarme reproduziu o fonte e a variante Indicador foi gerada sem chamadas de alerta.

SHA-256 do fonte `0a870f9c96c66dc3c77197367e12eb5b0860b3a5dfe61f7423e9fba0ccae7231`.
