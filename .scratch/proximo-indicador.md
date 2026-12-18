# Planejamento do próximo indicador NTSL

Definir a próxima entrega para o Profit Pro e consolidar as regras em um PRD, uma especificação e tarefas verificáveis antes de escrever o fonte.

## Escopo confirmado

- Indicador em NTSL para o Profit Pro, alinhado à leitura de estrutura, fluxo, leilão e intermercados.
- Seguir o fluxo de documentação, revisão e homologação do repositório.

## Diagnóstico do portfólio

Há dez indicadores com fonte. O SMC cobre estrutura e liquidez, o Delta Efficiency e o Saldo de Agressão cobrem medidas de agressão, e o VWAP Bands cobre a distância da VWAP. Força e Correlação já tratam de intermercados. O Volume Profile aparece como contexto de leitura manual nos PRDs de [Engolfos](engolfos-footprint/prd.md), [Saldo de Agressão](saldo-de-agressao/prd.md) e [Correlação](correlacao/prd.md).

O Delta Efficiency tem regressão local registrada e aguarda validação de [compilação](delta-efficiency/tasks/02-validar-fonte-profit.md) e [painel e Replay](delta-efficiency/tasks/03-validar-painel-replay.md). Uma próxima entrega independente reduz dependências de fontes ainda em homologação.

## Propostas para escolha

| Indicador | Resultado no gráfico | Dependência técnica |
| --- | --- | --- |
| Mapa de Leilão TPO (recomendado para investigação no Profit Pro) | POC temporal, VAH, VAL, Initial Balance e migração de valor entre sessões | Perfil construído por intervalos de tempo e níveis de preço, com paridade histórica a investigar. |
| Mapa de Leilão por Volume | VPOC, VAH/VAL calculadas por volume e migração do valor | Disponibilidade de volume por preço via NTSL, licença e dados históricos. |
| Regime intermercados | Classificação do contexto do índice com base na cesta de ativos já utilizada | Critérios de classificação e validação das séries existentes. |

As funções `VolumeAtPrice`, `HighestVolume` e `HighestVolumePrice` são documentadas pela Nelogica para Profit Ultra e Automação Premium ou superior. A licença e a disponibilidade histórica precisam ser verificadas antes de escolher a implementação por volume. No TPO, a contagem de oportunidades por intervalo e nível de preço define o perfil temporal. Se a construção usar a faixa de candles, registrar a granularidade e validar a correspondência com o TPO nativo.

Referências oficiais: [Funções de volume](https://ajuda.nelogica.com.br/hc/pt-br/articles/36005745083419-Novas-Fun%C3%A7%C3%B5es-de-Volume), [TPO Profile](https://ajuda.nelogica.com.br/hc/pt-br/articles/360050477571-TPO-Profile), [Manual NTSL atualizado](https://www.nelogica.com.br/manual-ntsl/index.html?lang=pt-br&theme=dark). O Context7 não encontrou uma documentação correspondente à NTSL e o PDF indicado pelo repositório não abriu na consulta web. Os artigos oficiais fundamentam a decisão inicial.

## Questões em aberto

- Qual indicador desenvolver a seguir?
- Qual licença e build do Profit serão usados para homologar a entrega?
- Após definir o indicador, quais dados, sessões e períodos serão suportados, quais regras definirão os estados e como deverão aparecer no gráfico?

## Etapas previstas de planejamento

1. Definir o indicador e as regras de domínio com exemplos de leitura.
2. Registrar objetivo e critérios de aceitação em `.scratch/<indicador>/prd.md`.
3. Verificar funções e requisitos de dados no manual oficial. Consolidar parâmetros, cálculos por candle, desenho, estados e casos-limite em `spec.md`.
4. Dividir o trabalho em tarefas numeradas, identificando casos de teste, dependências, verificação local e homologação no Profit.
5. Apresentar o plano para revisão antes da implementação.
