# 02 — Validar cestas, médias e tela operacional

Status: ready-for-human

Dependências: [01 — Conferir séries e referências](01-conferir-series-e-sessoes.md).

- [ ] **COR-2.** Com os feeds já conferidos, ativar `SeriesConferidas`. Conferir os perfis separado e conjunto, com e sem inversão e média simples. Conferir a independência do observacional e a preservação do grupo direto diante de uma falha no inverso.
- [ ] **COR-3.** Verificar as saídas 8–12, a independência entre visibilidade e médias, o aquecimento e a lacuna visual em cada traçado afetado. Conferir a escala percentual e a linha zero.
- [ ] **COR-4.** Comparar 01/09/2025 em torno de 11h11 e 11h44 quando houver dados. Registrar horários, perfil, diferenças, build e hash desta revisão. Usar histórico sincronizado para a cesta completa.

A execução local com barras sintéticas conferiu os modos de soma, a inversão, a média independente da visibilidade e o reinício do aquecimento após lacuna. A renderização dos plots e a comparação com dados reais estão pendentes no Profit.

## Comparação visual de 23/11/2026

A captura enviada mostra duas instâncias de Correlação no WINFUT de 1 minuto, uma com fechamento anterior, média simples e WDOFUT, e outra com abertura, soma bruta e DOLPRO. A primeira também mostra os cinco ativos individuais. Na referência do professor, o vídeo do mesmo pregão mostra os traçados por volta de 11h29, mas a captura não expõe a configuração dos ativos nem das fórmulas. O título menciona 12 ações sem identificar quais entram em cada traçado. A captura da Aula 6 é de outro pregão, em 01/09/2025.

- [ ] Comparar a Linha 8 de uma única instância, primeiro com o perfil separado da Aula 6. Usar `TipoSomatorio=1`, `Considerar=1`, `MediaSimples=Não`, `InverterGrupo=Não`, médias aritméticas de 45/100 e ocultar os cinco ativos individuais e o ativo do gráfico. Conferir fechamento anterior e retorno de VALE3, IFNC e PETR4 num candle comum, antes de acrescentar o grupo inverso ou o observacional.
- [ ] Obter a configuração do professor de 23/11 e confrontar o mesmo intervalo de 10h05 a 11h29. Confirmar ativos, referência, inversão e média simples antes de atribuir a diferença residual à fórmula. Se a sessão anterior de DOLPRO não couber no eixo do WIN, registrar a ausência da referência do grupo inverso antes de comparar.
