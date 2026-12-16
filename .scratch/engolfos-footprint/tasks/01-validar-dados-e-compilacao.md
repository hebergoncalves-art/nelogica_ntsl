# 01 — Compilar a regra e conferir os dados no Profit Pro

Status: ready-for-human

A comparação de agressão usa a mesma fonte da [homologação do Saldo de Agressão](../../saldo-de-agressao/tasks/01-compilar-e-conferir-fonte.md). A compilação da regra pode ser conferida enquanto essa validação estiver em andamento.

## Aceite

- [ ] Criar **Regra de Coloração** com o fonte, compilar e aplicar ao preço por **Inserir Regra de Coloração**. Registrar o resultado, a versão, o módulo e o SHA-256 usado.
- [ ] Em WIN de vencimento fixo, em 5 minutos, selecionar os mesmos pares no histórico e no replay. Conferir OHLC, compra, venda, saldo de agressão em **Quantidade** e volume total em contratos. Incluir pares de abertura, meio e fim do pregão e pelo menos uma virada ou lacuna para verificar o alinhamento.
- [ ] Conferir a fonte de ENG-01 a ENG-05 e ENG-06 a ENG-08 quando houver replay. Exigir paridade dos valores nas barras com dados correspondentes. Em caso de diferença, registrar ativo, horário, dados nativos, filtros e lado afetado antes de homologar.

| Campo | Registro |
| --- | --- |
| SHA-256 da revisão verificada no repositório | `5adda9a5b97b639088c7f7135437383de39a631ebeee2c14c9a52c4195239e5b` |
| SHA-256 da revisão compilada no Profit | Pendente |
| Versão do Profit Pro, módulo e compilação | Pendente |
| Ativo, período, data e filtros | Vencimento de WIN a registrar, 5 minutos |
| Parâmetros | Cores padrão. Registrar `PeriodoMediaDelta`, `ConfirmacaoPosDivergencia`, `BarrasPivoFluxo` e `PrazoRetesteRompimento` em cada conferência. |

| Modo e par de horários | OHLC, compra, venda, delta e quantidade de referência | Valores observados | Resultado |
| --- | --- | --- | --- |
| Pendente | | | |

## Ocorrência de compilação

A captura do Editor para a revisão `2ad73fd510f3b7cb7003ab0f1671b9792fa31306cf1d90c3537e8084752eefa2` mostra código não compilado, com marcações nos quatro parâmetros de `PrecosValidos` que coincidiam com séries nativas de OHLC. A revisão atual usa identificadores próprios para esses parâmetros e lê as séries do candle anterior antes das condições. A verificação estática passou. A recompilação no Editor está pendente. [Séries nativas da NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=15)

[Fonte](../../../src/indicadores/engolfos-footprint.ntsl) · [Especificação](../spec.md)
