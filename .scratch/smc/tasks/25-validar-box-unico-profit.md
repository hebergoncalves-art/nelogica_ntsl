# 25 — Conferir o box único no Profit Pro

Status: ready-for-human

Depende da [tarefa 24](24-box-unico.md). O usuário opera o Editor de Estratégias e o Replay.

## Compilação e visual

1. Exportar com `./scripts/exportar-smc-profit.ps1 -Tipo Indicador -Destino ./smc-indicador-box-unico-r3.ntsl` em destino livre. Colar o fonte em uma estratégia de indicador e recompilar. Ao recuperar presets anteriores, conferir os valores dos parâmetros pelo nome, incluindo as três opções VWAP. `PaginaTelemetria` deixou de existir.
2. No PETR4 em 10 min e WINFUT em 60 min, usar `ModoFaixaOB=0`, `MostrarTelemetria=True`, `TamanhoFonteTelemetria=10` e `RecuoResumoBarras=64`. Ativar estrutura, mapa e qualidade para conferir os campos disponíveis. Comparar as dimensões dos mosaicos de referência. O box deve mostrar os dados à esquerda, com fonte reduzida e linhas juntas. Ajustar o recuo de acordo com o número de candles visíveis se necessário.
3. Conferir que há um único campo de ruptura swing e outro interno, que os detalhes de origem, confirmação, publicação, zonas, captura e qualidade estejam legíveis e que o texto caiba na janela. Os módulos indisponíveis devem ter estado explícito. O box pode crescer quando houver mais dados.
4. Ativar `MostrarVWAPBOS`, `MostrarVWAPSweep` e `MostrarVWAPSwing`. Conferir as três VWAPs quando houver âncoras elegíveis e a ausência de campos VWAP no box. No Replay, verificar substituição do quadro na virada e equivalência após recarga do mesmo trecho. Desligar a telemetria e conferir que restam as marcações do gráfico.
5. Se a versão do Profit permitir ancoragem fixa de texto à esquerda, testar separadamente uma estratégia mínima `begin if LastBarOnChart then HorizontalLineCustom(Close, clWhite, 0, 2, "TESTE", 5, 0, 0, 0, 0); end;`. Registrar se a fonte é legível, se o texto acompanha a borda visível em dois zooms e se a espessura zero desenha algum traço ou causa erro. A r3 utiliza segmentos curtos com recuo em barras, cujo posicionamento depende do zoom.

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte r3 | `592f33aaf10e74108a142564ee64a6c414297747f1d57e305aad63952b7e5f43` |
| SHA-256 da variante Indicador r3 | `4cd0175e60040184f508e01025439ba3540511d56d1cd203d0f40e82a313e2eb` |
| Versão do Profit e compilação | Pendente |
| Ativo, período, zoom, recuo e Replay | Pendente |
| Resultados de legibilidade, posição e virada | Pendente |
