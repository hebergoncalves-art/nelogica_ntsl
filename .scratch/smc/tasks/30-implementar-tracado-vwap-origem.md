# 30 — Desenhar VWAP de OB desde a origem após confirmação

Status: ready-for-human

Depende da evidência gráfica da [sonda 29](29-validar-tracado-vwap-origem.md): o Profit do usuário mostrou os três segmentos em chamadas fixas e apenas o último segmento da chamada em laço.

- [x] Implementar `DesenharVWAPOBDesdeOrigem(True)` com reconstrução gráfica da origem ao primeiro ponto publicado de cada OB selecionado. Usar chamadas fixas independentes de LineSegment.
- [x] Preservar a publicação causal e os plots históricos. Verificar origem, pontos ponderados, compra e venda, múltiplos OBs, recarga, opção desabilitada e intervalos extensos.
- [x] Validar localmente e registrar a revisão para recompilação, conferência visual e Replay pelo usuário no Profit de 60 minutos.

## Evidência local

- V12 verifica a ausência de linhas antes da publicação, a reconstrução a partir dos pesos reais, a junção com o primeiro valor publicado, os pontos anteriores estáveis após alteração intrabar, compra e venda simultâneas, recarga, remoção, desativação e amostragem dos intervalos longos.
- V13 verifica 20 OBs swing e 400 chamadas fixas simultâneas com continuidade dos segmentos em todas as curvas no interpretador.
- `node scripts/testar-regressao-smc.cjs` aprovou 126 cenários. `./scripts/verificar-indicador.ps1 -Indicador smc` concluiu a verificação estrutural.
- SHA-256 da revisão `8fd17a6377c7c42899eaa7ff98c83654cad48d6c2ffd10ab9559052d0cfb477f`. A renderização e a remoção de objetos dependem da homologação no Profit Pro.
