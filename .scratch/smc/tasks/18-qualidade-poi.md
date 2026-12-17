# 18 — Evidências de qualidade de POIs

Status: ready-for-human

- Q01: conferir corpo, amplitude, ATR anterior e quantidade relativa no rompimento que cria um OB e no candle central de um FVG. Conferir largura do FVG em ticks.
- Q02: conferir BOS, CHoCH e captura já confirmados na publicação e que uma confirmação posterior preserva as evidências originais.
- Q03: conferir duas visitas separadas, mitigação parcial, preenchimento, aquecimento e estabilidade em recarga. Comparar o cálculo com os desenhos legados ocultos e o mapa desligado.
- Q04: conferir igualdade de saídas legadas nos cinco modos e de alertas, VWAPs e notas com os recursos novos ligados.

## Validação no Profit Pro

Compilação e Replay pendentes. Ativar `MostrarQualidadePOI=True` no modo 0 e conferir o OB e o FVG ativos mais recentes. Repetir com mapa e desenhos legados ocultos. Registrar SHA-256, versão do Profit, ativo, tick, período, parâmetros, janela de Replay e o resultado dos casos.

## Evidência local

- `PQ01` conferiu corpo/ATR `1,20`, corpo/amplitude `80%`, volume relativo `3,00×`, FVG `12 ticks`, CHoCH interno, captura e `57%` de mitigação depois de duas visitas com penetração.
- `PQ02` gerou um FVG por OHLC com o desenho legado oculto e conferiu publicação após o fechamento e dados indisponíveis durante o aquecimento.
- SHA-256 `450131c8a081bca4c33fb031ac0bd5368c3c12f28e8f52614705356f3d2a43fe`.

## Calibração

Pendente de amostras reais por família. Coletar os valores observados na publicação e os desfechos posteriores, ajustar os pesos nos períodos mais antigos e avaliar nos posteriores. Aplicar o protocolo aos demais POIs após avaliar OBs e FVGs.
