# 28 — Exibir VWAP por todos os OBs swing ativos

Status: ready-for-human

O usuário relatou que a VWAP Swing não exibia uma linha por OB no gráfico de 60 minutos e pediu a opção para todos os OB Swing. A nova opção deve ter filtro de qualidade opcional por meio do controle já existente.

- [x] Habilitar `MostrarVWAPTodosOBSwing(False)`, com precedência sobre o modo de qualidade quando ambos estiverem ativos.
- [x] Conferir linhas de OBs swing compradores e vendedores sem ruptura qualificada, remoção causal, limite da quantidade de blocos, ausência de duplicidade e paridade com o modo de qualidade.
- [x] Confirmar a correspondência com OBs gerados pelo detector OHLC e executar regressão e verificação estrutural antes de registrar nova revisão para validação no Profit.

## Evidência local

- V10 cobre publicação por OB sem ruptura qualificada, origem na barra zero, compra e venda, exclusão de OB interno, limite, remoção, recarga e precedência do modo todos.
- V11 usa o detector OHLC nativo em 350 candles, incluindo até cinco linhas simultâneas. Todos os valores coincidem com as VWAPs calculadas independentemente desde as origens dos OBs ativos selecionados.
- Regressão completa `node scripts/testar-regressao-smc.cjs`: 124 cenários aprovados. `./scripts/verificar-indicador.ps1 -Indicador smc`: verificação concluída.
- SHA-256 `411a3d7be3986619f4202fe4a0575fefcb3159dd42ba3e3d5cefa1b9e2924d31`. Compilação e conferência da nova revisão no Profit ainda pendentes na tarefa [27](27-validar-vwap-estrutural-profit.md).
