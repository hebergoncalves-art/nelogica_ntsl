# 01 — Conferir histograma e diagnóstico no Profit Pro

Status: ready-for-human

Dependências para habilitar a saída operacional: [conferência de séries auxiliares](../../correlacao/tasks/01-conferir-series-e-sessoes.md).

- [ ] **FOR-1 e FOR-3.** Compilar como indicador independente. Confirmar WDOFUT, peso 1 nos cinco slots e `SeriesConferidas=Verdadeiro` na configuração inicial. Com os feeds conferidos, comparar os retornos e as contribuições dos cinco slots com o histograma. Zerar um peso e conferir que o histograma some e o diagnóstico permanece disponível.
- [ ] **FOR-2.** Verificar limites inclusivos da janela, ausência de candle auxiliar, lacuna no eixo principal, virada de data e última barra pendente. Comparar um candle antes e depois da chegada do sucessor em tempo real.
- [ ] **FOR-3.** Conferir zero, lacuna, cores e perfil Dólar indisponível. Verificar o indicador em painel próprio sem Correlação aplicado.
- [ ] **FOR-3.** Com `Diagnostico=6`, registrar o código da Linha 1 num candle fechado que ficou sem histograma. Conferir os slots apontados em seus gráficos individuais.
- [ ] **FOR-4.** Comparar orientação e sinal com a captura de 01/09/2025, em torno de 11h11 e 11h44, quando houver dados. Comparar magnitude com o cálculo independente do perfil configurado.

A revisão com o diagnóstico da cesta tem SHA-256 `fe6c6f6dd0da1fa95221f1b706d712e5424b2c537633edded2b8e32308067dc3`. A execução local conferiu as 32 combinações dos cinco slots com ausências no candle anterior e atual, além das lacunas no eixo, da janela e da distinção entre zero e ausência no histograma.

Em 09/12/2026, a revisão anterior apareceu em painel próprio com pesos iguais a 1 e `SeriesConferidas=Verdadeiro`, sem barras. A revisão atual exibiu a linha de diagnóstico em **16** no WINFUT de 1 minuto às 12h53, com `Diagnostico=6` e DOLPRO no quinto slot. A falta de um par de fechamentos válidos nesse slot explica a supressão naquele candle. A captura do diagnóstico também mostrou os cinco pesos zerados. Falta testar o feed de DOLPRO em gráfico individual ou selecionar WDOFUT para um teste com a cesta alternativa.

[Fonte](../../../src/indicadores/forca.ntsl) · [Especificação](../spec.md)

A captura de 09/12/2026 às 17h00 mostra o histograma com WDOFUT e os cinco pesos em 1. Os 22 parâmetros da instância foram conferidos contra os valores padrão da revisão `bd0491710f5999b4118186122ca40fd43a2a5034d0bafeac20af0744bdd10208`. A reaplicação dessa revisão no Profit fica pendente.
