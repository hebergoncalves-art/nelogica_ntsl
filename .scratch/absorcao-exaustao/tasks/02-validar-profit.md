# 02 — Compilar e validar no Profit Pro

Status: ready-for-human

Dependência: [01 — Regressão local](01-regressao-smc.md).

- SHA-256 da revisão local: `8ef3f1ff8434cbafb683313a3d89e29098d518424ece1c762d2d4d24581cb731`.
- Executável encontrado: Profit `5.0.4.43`. Versão em uso, módulo e compilação pendentes de conferência no Editor.

1. Compilar o [fonte SMC](../../../src/indicadores/smc.ntsl) no Editor de Estratégias. Aplicar em WIN e registrar ticker, versão, módulo e SHA-256 da revisão usada.
2. Em 1 e 5 minutos, verificar as agressões de compra e venda contra os dados nativos do mesmo candle. Conferir se o histórico fornece agressão válida na abertura, no meio e no fim de pelo menos cinco pregões anteriores. Carregar dez pregões completos para a janela integral.
3. Conferir a camada habilitada, o perfil Estrito e o alarme desligado por padrão em uma instância nova. Anotar exemplos positivos e negativos por horário. Conferir a faixa histórica, o delta, o ATR anterior, os limites da região SMC e se o marcador só aparece quando o fechamento da reação fica observável.
4. Repetir no replay e após recarregar o gráfico. Conferir o momento da publicação e verificar se um rótulo do SMC no mesmo candle interfere na leitura do marcador. Reservar pregões posteriores, diferentes dos usados na calibração, para a conferência final.
5. Com uma instância do SMC por gráfico, ligar `AlertasAbsorcaoExaustao` com `AlertasSMC` e `AlertasFVG` desligados. Conferir que a carga fica silenciosa e que um marcador novo gera uma única chamada de alarme com a cor da reação. Repetir com o alarme desligado e conferir que o marcador permanece visível. Se o Editor exigir regra dedicada para notificar, usar o mesmo fonte como Estratégia de Alarme, com os mesmos parâmetros e **Ao satisfazer condição**. [Estratégias de Alarme do Profit](https://ajuda.nelogica.com.br/hc/pt-br/articles/4407277046171-Estrat%C3%A9gias-de-Alarme)
6. Repetir o replay de 08/12/2026 com os perfis Estrito, Balanceado e Sensível. Em cada período, carregar o mesmo histórico e observar o mesmo horário final. Registrar os marcadores confirmados por perfil e verificar os sinais exclusivos dos perfis mais permissivos.

| Ativo e período | Data, horários do candidato e confirmação | Faixa e região | Compra / venda | Delta / ATR | Esperado | Observado |
| --- | --- | --- | --- | --- | --- | --- |
| Pendente | | | | | | |

## Evidência histórica do diagnóstico no gráfico

Print enviado pelo usuário de uma revisão anterior, quando o resumo ainda existia, para o pregão processado de 08/12/2026. Ambos os gráficos mostram o motor pronto, ATR 14/14 e referência suficiente na faixa das 18h. A versão e o SHA-256 daquela instância não foram confirmados.

| Período | Referência às 18h | Fluxo válido / fechados | Prontos | Testes | Candidatos ABS | Candidatos EXH | Confirmações |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 min | 250 candles em 10 pregões | 561/561 | 561 | 118 | 0 | 3 | 0 |
| 5 min | 50 candles em 10 pregões | 112/112 | 112 | 12 | 0 | 0 | 0 |

O print confirma que o resumo apareceu no gráfico e que a versão carregada processou dados de agressão e testes em regiões. A publicação de um evento confirmado permanece pendente de conferência.

## Comparação dos perfis em replay

| Período | Perfil | ABS confirmados | EXH confirmados | Sinais exclusivos |
| --- | --- | ---: | ---: | --- |
| 1 min | Estrito | | | |
| 1 min | Balanceado | | | |
| 1 min | Sensível | | | |
| 5 min | Estrito | | | |
| 5 min | Balanceado | | | |
| 5 min | Sensível | | | |
