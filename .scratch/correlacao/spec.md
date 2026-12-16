# Especificação — Correlação intermercados

## Entradas e sessão

- Estratégia de Indicadores para gráfico temporal de 1 minuto, em horário de São Paulo. Seletores nativos de ativo com VALE3, IFNC e PETR4 no grupo direto, DI1FUT e WDOFUT no inverso e ISPFUT como observacional. O padrão mostra os grupos e o observacional, oculta os cinco componentes individuais e o ativo do gráfico, e usa o modo separado, abertura da sessão, média simples, inversão e médias de 45/100. O diagnóstico começa em 0. Para BOVA11 como observacional, ajustar seu horário ao mercado à vista.
- As janelas configuráveis de candles são 10h00–18h00 para os três ativos à vista, 09h00–18h00 para DI e ISPFUT, 09h00–18h30 para o dólar e 09h00–18h25 para o gráfico WIN. A última hora pode incluir o candle com o negócio do leilão conforme a série. Ajustar a grade para o período histórico e o instrumento selecionados. A data do gráfico separa as sessões. Usar contratos de vencimento fixo para homologar rolagem.
- Cada ativo tem sua própria referência. `Considerar=1` usa o último fechamento válido da data anterior observada, dentro da janela do ativo. Só aceitar a referência quando o gráfico tiver alcançado o horário final configurado naquela data sem lacuna no eixo desde o fechamento escolhido. `Considerar=2` usa a primeira abertura válida da sessão observada a partir do horário inicial. Pela regra estrita, o gráfico deve cobrir o intervalo entre o horário inicial e a primeira abertura válida.
- No WIN, usar a abertura para o composto de cinco ativos quando faltar cobertura do encerramento de DOLPRO. Para homologar o fechamento anterior desse composto, usar um gráfico de diagnóstico que alcance o fechamento dos cinco ativos e conferir os últimos candles de cada série. O fechamento é o negociado na janela, sem o preço de ajuste e sem o after-market à vista.
- `ToleranciaFuturosMin` começa em 5. Com um valor positivo e `Considerar=2`, os slots de DI, dólar e observacional podem usar a primeira abertura observada até esse número de minutos após o início configurado, inclusive, quando a regra estrita falhar. O valor 0 seleciona a regra estrita. A referência fica fixa até a próxima sessão. Conferir a abertura aceita contra o gráfico individual antes de comparar resultados. Os slots à vista e o ativo principal seguem a regra estrita.
- `SeriesConferidas` começa ativado no perfil da captura de 09/12/2026. Desativar o parâmetro suspende os retornos operacionais enquanto se conferem ticker, feed ou modo de execução diferentes. O diagnóstico continua mostrando os preços e as referências calculadas. A NTSL disponível no terminal do projeto já rejeitou `Asset.Date`. Os slots usam OHLC sincronizado pelo Profit e o código detecta preços vazios. Se a plataforma repetir cotação sem indicar a lacuna, o perfil correspondente fica sem homologação. OHLC histórico também não comprova o instante em que um dado atrasado chegou.

## Cálculo e plots

- Retorno diário de cada ativo igual a `100 × (fechamento / referência − 1)`. Exigir OHLC positivo nos campos usados. Tratar ausência por série. A primeira barra do gráfico e o início da data reconstituem o estado, e reavaliações partem da barra anterior.
- `TipoSomatorio=1` mostra direto e inverso separados. `TipoSomatorio=2` acrescenta a cesta conjunta. `InverterGrupo` muda o sinal apenas da contribuição inversa. `MediaSimples` divide o direto por 3, o inverso por 2 e o conjunto por 5. No perfil conjunto recomendado, ativar média simples e inversão.
- Séries 1–7 para os cinco componentes brutos, observacional e ativo do gráfico, respectivamente, com chaves próprias. Série 8 para direto, 9 para inverso, 10 para a cesta e 11–12 para médias. A média aritmética usa a série 8 no perfil separado e a 10 no conjunto. Validar janelas completas de 45/100 candles por padrão, com continuidade entre sessões e reinício ao faltar um candle esperado dentro da sessão ou um valor da série em uma barra existente.
- `Diagnostico=1..7` substitui a tela operacional pelos dados de um slot. Plots 1–4 indicam abertura, fechamento, referência e variação percentual. Para DI, plot 5 indica `100 × (taxa atual − referência)` em pontos-base quando o feed entrega a taxa em unidades percentuais. O cursor e os gráficos individuais fornecem a comparação por data e hora. O diagnóstico mostra os preços disponibilizados no slot, inclusive quando a inspeção está investigando se são repetidos.
- Para bloquear a barra aberta, os plots operacionais publicam até a penúltima barra do gráfico. A última fica pendente até o aparecimento da sucessora. As fórmulas não consultam o candle futuro.

## Casos esperados

| Caso | Resultado |
| --- | --- |
| Fechamento anterior 100, abertura 102, fechamento atual 103 | +3,0000% no modo 1 e +0,9804% no modo 2 |
| Diretos +1,0%, +0,4%, −0,2%. Inversos +0,3%, +0,5% | Direto +1,20%, inverso bruto +0,80%. Com inversão e média simples, direto +0,40%, inverso −0,40%, cesta +0,08% |
| DOLPRO fora do horário coberto ou sem candle | Direto permanece. Inverso e cesta ficam indisponíveis; médias do conjunto reiniciam |
| Primeiro dia carregado às 11h | Sem abertura de sessão até o próximo dia carregado desde o início exigido |
| Início às 09h00, primeiro candle auxiliar visível às 09h03, com lacuna no eixo | Tolerância 0 deixa a referência indisponível. Tolerância 3 aceita a abertura desse candle. Tolerância 2 o rejeita |
| Fechamento de DOLPRO às 18h30, gráfico encerrado às 18h25 | Referência anterior de DOLPRO indisponível na próxima sessão |
| Direto constante +0,50%; cesta constante +0,08% | Após o aquecimento, média de cada perfil igual à sua série principal, mesmo com ela oculta |
| DI muda de 13,00 para 13,05 | +0,3846% de variação relativa e +5 pontos-base no diagnóstico |

[Manual NTSL](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=20) · [Horários de ações e índices](https://www.b3.com.br/data/files/99/B7/82/67/8A631A103BBB511AAC094EA8/OC%20050-2026-VNC%20NOVOS%20HORARIOS%20DE%20NEGOCIACAO_PT.pdf) · [Horários de juros](https://www.b3.com.br/pt_br/solucoes/plataformas/puma-trading-system/para-participantes-e-traders/horario-de-negociacao/derivativos/taxas-de-juros/) · [Horários de câmbio](https://www.b3.com.br/pt_br/solucoes/plataformas/puma-trading-system/para-participantes-e-traders/horario-de-negociacao/derivativos/cambio-e-dolar-pronto/)
