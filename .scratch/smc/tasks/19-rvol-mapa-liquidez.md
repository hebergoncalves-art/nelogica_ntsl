# 19 — RVOL da última visita

Status: ready-for-human

- `MR01` — confirmar `4,10x` com média de 1.000 contratos e candle de 4.100. Conferir o maior valor durante uma visita, o reinício na reentrada, a captura pendente e a recuperação. Comparar recarga, reavaliação intrabar, gap sem interseção e paridade com `PeriodoRVOLMapa=0`.
- `MR02` — conferir aquecimento, quantidade atual zero, quantidade histórica negativa, média zero e reinício da janela após OHLC inválido.
- `MR03` — forçar a reciclagem de uma geração capturada e conferir que o nível novo começa sem pico nem visitas.

## Evidência local

- `MR01` a `MR03` passaram no simulador. A primeira visita chegou a `6,00x`. A segunda começou em `0,96x` e congelou em `2,10x` na tomada com interseção. O Sweep preservou `2,10x` e o gap sem interseção preservou `0,96x`.
- `node scripts/testar-regressao-smc.cjs` aprovou os 109 cenários.
- SHA-256 `dd9be1f91a1b8405a479c6108a2daaed7d2897c9360ed3ace155e34fe6a8adda`.

## Validação no Profit Pro

No modo 0, ativar `HabilitarMapaLiquidez=True` e manter `PeriodoRVOLMapa=60`. Calcular manualmente a quantidade do candle fechado dividida pela média dos 60 anteriores e conferir o pico na última visita. Repetir após sair da faixa, tocar novamente e recuperar após uma tomada. Testar `PeriodoRVOLMapa=0` e comparar o restante do rótulo. Na aba **Tabela** do Volume At Price, selecionar **Quantidade** e conferir quanto da atividade realmente ocorreu na banda para o mesmo intervalo disponível.

Registrar versão do Profit, SHA-256, ativo, período gráfico, tick, parâmetros e resultado observado para cada caso. Compilação e Replay pendentes.
