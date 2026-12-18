# 23 — Validar legibilidade e inserção única no Profit Pro

Status: ready-for-human

Para o box consolidado da r3, consultar a [tarefa 25](25-validar-box-unico-profit.md).

Depende da [tarefa 22](22-legibilidade-smc.md). O usuário opera o Editor de Estratégias e o Replay. Usar um layout de teste novo, pois as configurações de indicadores são sincronizadas entre gráficos de um mesmo layout. [Layouts do Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/4406128783131-Como-usar-indicadores-distintos-em-cada-gr%C3%A1fico)

## Inserção única

1. Gerar a variante com `./scripts/exportar-smc-profit.ps1 -Tipo Indicador -Destino ./smc-indicador-legibilidade-r2.ntsl` em um destino livre. Colar o fonte em uma estratégia nova do tipo Indicador e executar **Verificar Sintaxe**. No layout vazio, usar **Inserir Indicador** uma vez, sobre o gráfico de preços, com `ModoFaixaOB=0`.
2. Anotar quantas entradas aparecem na lista de indicadores e na barra de títulos. Conferir os parâmetros de cada entrada e ocultar cada uma, restaurando antes do próximo teste. Anotar o efeito nas linhas, nas VWAPs e nos marcadores BOS e CHoCH. A inserção única deve oferecer estrutura, zonas e painel em conjunto. [Inserção e remoção de indicadores](https://ajuda.nelogica.com.br/hc/pt-br/articles/40052434061595-Como-inserir-ou-excluir-um-indicador-do-gr%C3%A1fico)
3. Se houver duas entradas independentes somente no layout original, comparar o modo e os parâmetros delas com o layout novo. Manter uma única instância principal com `ModoFaixaOB=0` no layout de teste. Se uma inserção no layout vazio ainda criar duas entradas, executar as sondas abaixo.

| Sonda | Corpo de uma estratégia Indicador |
| --- | --- |
| Série | `Plot(Close);` |
| Texto | `if LastBarOnChart then PlotText("TEXTO", clWhite, 3, 10, Close);` |
| Estudo | `if LastBarOnChart and (CurrentBar > 0) then LineSegment(Close, Close, Date[1], Date, False, "ESTUDO", clWhite, 1, 2, 10, 1, Time[1], Time);` |
| Combinações | Série + Texto, Série + Estudo e Série + Texto + Estudo |

Colocar cada corpo entre `begin` e `end;`. Inserir cada estratégia uma vez e anotar a contagem e o efeito de ocultar cada entrada. Se a versão expuser saídas distintas para uma inserção, verificar se a opção **Exibir texto na barra de título**, nas configurações do gráfico, recolhe as duas legendas mantendo todos os desenhos. Registrar o resultado antes de propor migração das chamadas de BOS ou CHoCH. [Barra de títulos](https://ajuda.nelogica.com.br/hc/pt-br/articles/9428363121819-Barra-de-T%C3%ADtulos)

## Legibilidade e Replay

1. No WIN de 5 minutos, ativar `MostrarTelemetria`, `HabilitarMapaLiquidez` e `MostrarQualidadePOI`. Selecionar `PaginaTelemetria=0`, `TamanhoFonteTelemetria=10` e `RotulosDetalhadosSMC=False`. Repetir a conferência em janela maximizada e no mosaico, em dois níveis de zoom. Esperar até oito linhas completas, captura e preço legíveis, margem antes da escala de preços e BOS/CHoCH visíveis. Guardar as capturas em tamanho normal.
2. Conferir um trecho com liquidez próxima, OB, FVG e rompimentos simultâneos. Comparar com `RotulosDetalhadosSMC=True` e fonte 16. Os detalhes devem voltar e a estrutura dos desenhos deve coincidir. Abrir as páginas 1, 2 e 3 em janela maximizada e ler origem, confirmação, publicação, preço e relações das VWAPs. Desligar o painel e conferir que BOS e CHoCH continuam visíveis.
3. Em Replay, avançar pelo menos três candles, incluindo uma captura publicada. Conferir que exatamente um bloco atual está visível, que os textos e segmentos antigos desaparecem na virada e que a recarga do mesmo trecho reproduz o candle fechado. Se houver resíduos, registrar a versão do Profit, o menor trecho que reproduz e qual tipo de desenho deixou o texto. Não registrar a revisão como validada até compilar e passar pela conferência no Profit.

## Reteste do erro na linha 8596

O Profit reportou `Argument out of range` na linha 8596 da primeira variante, ao montar o rótulo de um nível ativo sem visitas. A revisão r2 monta os rótulos no bloco de desenho, sem a função que recebia uma string vazia nessa chamada.

Repetir o trecho com `HabilitarMapaLiquidez=True` e conferir um nível ativo antes e depois da primeira visita. O compacto deve manter a legenda base e acrescentar `TESTE` após a visita. No detalhado, conferir `intacta` e `testada` com a contagem de visitas. Se o erro reaparecer, registrar a linha da r2 e o trecho usado.

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte r2 | `0c292772b322fd49feaa0420f8beafe327a53f49468eeaadbf0bbc7191452522` |
| SHA-256 da variante Indicador r2 | `91a18621f0114f261524643f407daecdd84ad39350fa59b632dad4e3aa1a68df` |
| Versão do Profit Pro e compilação | Pendente |
| Ativo, período, parâmetros e trecho do Replay | Pendente |
| Contagem de entradas e efeito de ocultá-las | Pendente |
| Resultados de legibilidade, virada e recarga | Pendente |
