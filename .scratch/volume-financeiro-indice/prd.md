# PRD — Volume Financeiro WIN + IND

## Objetivo

Ver em um só histograma o volume financeiro negociado pelo mini índice e pelo índice cheio em cada candle de minutos do Profit Pro.

## Critérios de aceitação

- **CA1.** A Estratégia de Indicadores compila e oferece os seletores `Mini` e `Cheio`, com `WINFUT` e `INDFUT` como padrões. A troca para contratos com vencimento específico é feita nas propriedades da estratégia.
- **CA2.** O painel separado exibe uma série de barras brancas. O valor de cada barra coincide com a soma, em reais, dos campos **Financeiro** dos dois candles correspondentes em gráficos de 1 e 5 minutos.
- **CA3.** Uma janela sem candle correspondente em um dos ativos fica em branco. Um candle presente com financeiro zero entra na soma. Dois seletores iguais suprimem o histograma.
- **CA4.** A barra em formação exibe o financeiro negociado até o momento e se atualiza quando muda o volume de qualquer um dos ativos. Depois do fechamento, o valor consolidado coincide com os dois candles fechados.

[Especificação](spec.md) · [Compatibilidade e histórico](tasks/01-validar-compatibilidade-e-historico.md) · [Atualização ao vivo](tasks/02-validar-atualizacao-ao-vivo.md)
