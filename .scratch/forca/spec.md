# Especificação — Força intermercados

## Interface e cálculo

- Inserir como **Força intermercados (estimativa)** em uma janela própria, sobre um gráfico temporal de 1 minuto em horário de São Paulo. Os seletores nativos da cesta começam com VALE3, IFNC, PETR4, DI1FUT e WDOFUT. O perfil Índice usa sinais iniciais `+1,+1,+1,−1,−1`, peso 1 em cada ativo e diagnóstico 0. O perfil Dólar permanece indisponível até ter cesta própria.
- `SeriesConferidas` começa ativado no perfil da captura de 09/12/2026. Desativar o parâmetro suspende o histograma durante a conferência de outro ticker, feed ou modo de execução. Os indicadores rodam separadamente. Uma barra exige fechamentos positivos do intervalo atual e do imediatamente anterior em cada ativo e na mesma sessão. Auxiliares são alinhados pelo Profit. Cotação antiga reaproveitada pelo terminal pode impedir a homologação.
- `retorno = 100 × (fechamento atual / fechamento anterior − 1)`. Cada contribuição vale `peso × sinal × retorno / soma dos pesos`. A altura do histograma é a soma das cinco contribuições. Exigir cinco pesos estritamente positivos e cinco sinais `+1` ou `−1`. Tratar sinais e pesos como parâmetros do modelo.
- A janela de plotagem usa o início da barra, incluindo 10h05 e 16h50. O cálculo da primeira barra da janela pode ler 10h04 se o candle existir na mesma sessão. A barra mais recente do gráfico fica pendente até a chegada da sucessora. Usar contratos de vencimento fixo ao homologar uma data de rolagem.
- Plot 1 em histograma. Cores configuráveis para direções positiva e negativa e marca discreta a zero para um valor válido. Resíduos numéricos inferiores a 0,0000000001 ponto percentual são tratados como zero. O modo `Diagnostico=1..5` usa os plots 1–4 para fechamento anterior, fechamento atual, retorno do par e contribuição, respectivamente. Os dois fechamentos e o retorno do par do slot podem ser inspecionados antes de habilitar `SeriesConferidas`. A contribuição exige a cesta configurada e o alinhamento conferido. A ausência do retorno no diagnóstico indica par inválido no eixo observado.

## Casos esperados

Com `Diagnostico=6`, a Linha 1 informa a disponibilidade da cesta nas barras fechadas dentro da janela. `−1` indica que o candle anterior do gráfico não é da mesma sessão ou que há uma lacuna de tempo. `0` indica que todos os slots receberam dois fechamentos positivos. Os demais códigos são somas dos slots sem fechamentos suficientes, na ordem dos seletores. VALE = 1, IFNC = 2, PETR4 = 4, DI = 8 e DOL = 16. Por exemplo, 24 indica falta nos slots DI e DOL. O diagnóstico funciona com `SeriesConferidas` desligado.

| Caso | Resultado |
| --- | --- |
| Pesos 2, 1, 1, 1, 1 e sinais padrão. Retornos +0,1%, 0, 0, +0,1%, 0 | +0,0166667%, barra branca |
| Inverter todos os retornos do caso anterior | −0,0166667%, barra roxa |
| Todos os ativos válidos com fechamento inalterado | Zero neutro, com marca na linha zero |
| Candles iniciados às 10h04, 10h05, 16h50 e 16h51, com pares consecutivos disponíveis | 10h05 e 16h50 incluídas, desde que confirmadas e com par válido |
| DI e DOL sem dados. Em outro trecho falta o minuto anterior do gráfico | Com `Diagnostico=6`, Linha 1 em 24 e −1, respectivamente |
| Um preço ausente, minuto anterior do gráfico ausente, mudança de data ou peso zero | Lacuna no histograma |
| Alterar somente a aparência ou remover Correlação | Mesmo valor por candle |

[Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=20) · [Replay multiativo](https://ajuda.nelogica.com.br/hc/pt-br/articles/16520965444763-Replay-de-M%C3%BAltiplos-Ativos)
