# 01 — Conferir séries e referências no Profit Pro

Status: ready-for-human

Dependências: nenhuma.

- [ ] **COR-1 e COR-4.** Compilar o indicador e confirmar os seletores, a versão e o plano. No gráfico de 1 minuto em horário de São Paulo, usar `Diagnostico=1..7`. Conferir abertura e fechamento do slot contra o gráfico individual no mesmo minuto, incluindo uma abertura tardia, um minuto sem candle auxiliar, a penúltima barra ao vivo e uma virada de data.
- [ ] **COR-1.** Conferir abertura e fechamento anterior por ativo, incluindo gráfico carregado após a abertura, fim de semana, data de horário especial e troca de contrato. Conferir o fechamento regular do mercado à vista e a exclusão do after-market. Registrar como indisponível o fechamento de DOLPRO quando o eixo do WIN não alcançar o fim de sua sessão.
- [ ] **COR-4.** Registrar abertura, fechamento e referência esperados e observados por horário, ticker, contrato e feed. Se um fechamento positivo for reaproveitado num minuto ausente, registrar o caso e manter `SeriesConferidas=Não` para essa configuração. Fazer a conferência de atualização em tempo real separadamente do histórico.

Na primeira revisão, o Editor indicou erro na declaração de `ativo` na linha 47. A revisão com a variável renomeada para `indiceAtivo` teve SHA-256 `e9e9d659fa7bb8fbd98a1d3ae6aebb82d027a6d28900ac0fd32ea34bb5ae37e1`. A execução local com barras sintéticas conferiu as duas referências, o efeito das lacunas e o diagnóstico de DI. Registrar build, plano, ativo-base, amostra e modo de execução.

[Fonte](../../../src/indicadores/correlacao.ntsl) · [Especificação](../spec.md)

As capturas dos diagnósticos 4, 5 e 6 no WINFUT de 1 minuto, em 23/11/2026, mostram os preços de DI1FUT, DOLFUT e ISPFUT com `Considerar=2` e a referência diária ausente. O SHA-256 da revisão com `ToleranciaFuturosMin` é `04feb8c1647c9610023ac74bfd93d74883d1680787a16c37c301f80966ed56da`. Passaram 26 verificações sintéticas da captura próxima da abertura, do limite em minutos e da virada de sessão.

- [ ] No gráfico histórico de 23/11, testar `ToleranciaFuturosMin=5` com início às 09h00. Confirmar a referência da Linha 3 nos diagnósticos 4, 5 e 6 e comparar cada preço com a abertura do gráfico individual. Registrar o primeiro horário observado. Se seguir sem referência, registrar a hora e a quantidade de candles do eixo do WIN perto das 09h00.

As capturas seguintes mostram a revisão com `ToleranciaFuturosMin=5` rodando no Profit. Em 23/11, os diagnósticos 4 e 6 exibem referência e retorno. A linha rosa também aparece no modo operacional. O diagnóstico 5, agora com DOLPRO selecionado, não mostra abertura, fechamento ou referência. Isso deixa a linha inversa indisponível no recorte. Falta testar o quinto slot com WDOFUT ou DOLFUT e comparar as referências com os gráficos individuais.

A captura de 09/12/2026 às 17h00 mostra a linha inversa com WDOFUT. Os 34 parâmetros da instância foram conferidos contra os valores padrão da revisão `4540899b530a9940af7abd0e6512eb2e2f3e0fc44066cec8def7b8c56b2c5b44`. A reaplicação dessa revisão no Profit fica pendente.
