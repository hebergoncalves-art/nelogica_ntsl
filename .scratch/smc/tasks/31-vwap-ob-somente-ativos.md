# 31 — Exibir apenas as VWAPs dos OB Swing ativos

Status: ready-for-human

Após conferir as capturas da versão anterior, o usuário solicitou somente curvas completas dos OBs swing ativos, removidas na invalidação do respectivo bloco, sem repaint operacional. Os plots históricos dos OBs anteriores causaram trechos desconectados no gráfico.

- [x] Desenhar integralmente as curvas dos OBs ativos selecionados, desde a origem até o candle atual, usando as chamadas fixas existentes. Omitir objetos de OBs invalidados ou fora da seleção e os plots históricos responsáveis por resíduos.
- [x] Conferir origem, remoção integral, atualização intrabar e recarga, filtros e limite de zonas, ausência de plots de OB históricos e independência das demais VWAPs.
- [x] Executar a regressão local e registrar a revisão para conferir a remoção efetiva dos objetos no Profit Pro.

## Evidência local

- V07–V13 foram adaptados à interface de objetos gráficos ativos, preservando as verificações de qualidade, direção, origem, quantidade, valores ponderados, publicação causal, recarga, capacidade e atualização intrabar.
- V14 confirmou remoção integral das VWAPs de compra e venda após as respectivas invalidações, ausência de plots históricos de OB e recarga sem curvas de blocos inativos.
- `node scripts/testar-regressao-smc.cjs` aprovou 127 cenários. `./scripts/verificar-indicador.ps1 -Indicador smc` concluiu a verificação estrutural.
- SHA-256 `d598a302e5c7c69e954c1d1910f9524d343db5c0f44f6eb97664dae91eea1e98`. A retirada efetiva dos objetos pelo renderizador do Profit aguarda homologação na [tarefa 27](27-validar-vwap-estrutural-profit.md).
