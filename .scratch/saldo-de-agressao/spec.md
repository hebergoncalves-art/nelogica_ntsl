# Especificação — Saldo de Agressão por Candle

## Entradas e publicação

- Criar uma **Estratégia de Indicadores** e aplicar com **Inserir Nova Janela**. Usar gráfico temporal intradiário em minutos ou segundos. A referência de homologação é WIN, contrato com vencimento definido, em 5 minutos. Em outro tipo de gráfico, suprimir a série e informar o período compatível.
- Ler `Open`, `Close`, `AgressionVolBuy` e `AgressionVolSell` do próprio candle. Aceitar abertura e fechamento positivos, volumes não negativos e pelo menos um lado com volume positivo. A paridade em quantidade e a cobertura das séries são verificadas no Profit. A dupla de valores retornada pela API não confirma a completude do feed.
- Para dado válido, calcular `delta = compra − venda`. Plotar `abs(delta)` no próprio candle. Com delta zero, manter a leitura numérica em `0` e desenhar um ponto neutro na base. Para dado indisponível, suprimir o plot e mostrar o estado quando os rótulos estiverem ativos.
- O Profit reavalia o candle anterior com a chegada do sucessor. Classificar e desenhar no índice do candle em avaliação. A última barra só aparece com `MostrarIntrabar=True`. O estado confirmado anterior é obtido das séries do indicador, inclusive na virada de data. Reprocessar com os dados atuais do Profit quando houver recarga ou correção do histórico.

## Painel e parâmetros

| Prioridade | Condição | Estado | Cor padrão |
| --- | --- | --- | --- |
| 1 | `Close > Open` e delta negativo | Divergência compradora | `#31D65C` |
| 2 | `Close < Open` e delta positivo | Divergência vendedora | `#F05252` |
| 3 | Delta positivo nos demais casos | Saldo comprador | `#D0D0D0` |
| 4 | Delta negativo nos demais casos | Saldo vendedor | `#A745CC` |
| 5 | Delta válido igual a zero | Saldo zero | `#9299A4` |

- `MostrarIntrabar=False` inicia com candles confirmados. `MostrarRotulos=False` preserva o painel limpo. Quando ativo, apresenta valor assinado em contratos e o estado por barra fechada, ou `Saldo indisponível` na lacuna. O zoom determina o espaço disponível para os rótulos.
- O resumo da linha zero exibe o último saldo confirmado válido. Com intrabar ligado e dado válido no último candle, apresenta `Provisório` com saldo e estado atuais. Se o candidato mais recente estiver indisponível, o resumo informa a lacuna e conserva o último saldo confirmado, quando houver.
- `DiagnosticoFonte=False`. Quando ativo, a leitura detalhada de candles fechados inclui compra e venda conforme retornadas pelas funções nativas. Usar esse modo para conferir o dado de origem com o Footprint em **Quantidade**.
- `CorDivergenciaCompradora`, `CorDivergenciaVendedora`, `CorSaldoComprador`, `CorSaldoVendedor` e `CorSaldoZero` aceitam o código inteiro de cor do Profit. O padrão `−1` aplica a cor RGB indicada na tabela.

## Conferência

O gráfico é a interface de aceitação. Os valores de SA-01 a SA-07 no PRD fornecem resultados esperados independentes. No histórico e no replay, registrar também os horários do penúltimo candle, da barra confirmada na virada de sessão e de uma transição intrabar. O verificador do repositório confere a estrutura da entrega e identifica a revisão por SHA-256. A compilação e o desenho dos elementos do painel são verificados no Editor e no gráfico do Profit.

[PRD e casos esperados](prd.md) · [Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf) · [Footprint](https://ajuda.nelogica.com.br/hc/pt-br/articles/360061300911-Plugin-Tape-Reading-Gr%C3%A1fico-Tape-Reading-Footprint)
