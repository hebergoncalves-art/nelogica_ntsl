# 04 — Corrigir comparação estrutural e avisos posicionais

Status: validada localmente

## Diagnóstico

- Na captura enviada pelo operador, o topo final do preço ultrapassa o topo anterior próximo ao rótulo central `EXH V`. O Cumulative Delta nativo apresenta extremo menor. Entre esses dois topos há aproximadamente 59 candles e vários pivôs internos.
- A partir das posições dos candles na imagem, foi reconstruída uma série aproximada de 151 amostras, usando altura em pixels como valor relativo de preço e extremidade do corpo do CVD conforme a cor como fechamento relativo. Os horários e valores reais do mercado não constam na captura. No simulador, a revisão com comparação consecutiva produziu zero sinais. A referência estrutural de 60 barras produziu uma divergência baixista na barra 150, vinculando as origens aproximadas 85 e 144 (indexação a partir de zero). A publicação ocorreu seis barras após o segundo topo. A reconstrução não confirma a paridade do `AccAgressSaldo` com o CVD nativo no terminal.
- O retorno do Editor apontou precisamente para `Date[lagLinha]` e `Time[lagLinha]` nos argumentos de `LineSegment` em duas condicionais. O fonte atualizado utiliza data e hora capturadas em séries e recuperadas em escalares antes do desenho.

## Aceite e evidência

- [x] CVD-09. A regressão estrutural falhou na revisão anterior e passou na revisão corrigida. Inclui cenário com distância de 59 barras, limite de 58, pivôs intermediários, empate da referência, espelho altista e fronteiras de trecho.
- [x] CVD-10. Os quatro acessos de Date e Time das linhas reportadas foram removidos. Os testes preservam os valores de data e hora dos segmentos de preço e CVD.
- [x] CVD-11. Diagnóstico opcional mostra motivo e valores comparados e preserva os sinais do indicador.
- [x] `node scripts/testar-regressao-cvd-divergence.cjs`: nove grupos passaram. `./scripts/verificar-indicador.ps1 -Indicador cvd-divergence` confirmou SHA-256 `e0bd151e1adfb2a9455359f8e723fdc7b4b05a348e2e39614f40656c40519c43`.
- [ ] Compilação da nova revisão e conferência das condições no Profit, conforme [tarefa 02](02-validar-fonte-e-cvd-nativo.md) e [tarefa 03](03-validar-historico-replay.md).
