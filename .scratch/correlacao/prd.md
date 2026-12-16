# PRD — Correlação intermercados

Mostrar como os ativos da cesta se movem durante o pregão do índice. A leitura separada destaca os grupos direto e inverso. A leitura conjunta mostra a resultante dos cinco ativos. O indicador ocupa uma janela percentual abaixo do preço no Profit Pro.

## Telas

- **Operacional.** Empilhar preço do WIN, Correlação e [Força](../forca/prd.md) em um gráfico de 1 minuto. Correlação usa linha zero, grupo direto em ciano, grupo inverso em roxo e cesta conjunta em azul. Os períodos de média aparecem sobre a série principal do perfil.
- **Diagnóstico.** Em outra instância, selecionar uma série e inspecionar a abertura, o fechamento e a referência do minuto pelo cursor do Profit. Conferir DI em pontos-base junto com a variação relativa. Manter Footprint e Volume Profile no layout complementar.

## Aceite

- **COR-1.** Cada ativo usa a própria abertura ou o próprio fechamento da sessão anterior, com lacunas quando a referência ou o candle está indisponível.
- **COR-2.** Os modos separado e conjunto respeitam os grupos, a inversão e a média simples. A falta de um ativo do grupo inverso ainda permite a leitura do grupo direto. O observacional e o ativo do gráfico são independentes do composto.
- **COR-3.** A série principal do perfil alimenta as médias de 45 e 100 candles. A visibilidade afeta apenas a apresentação.
- **COR-4.** O diagnóstico permite conferir os dados auxiliares antes de habilitar os cálculos operacionais. Comparar com a Aula 6 e registrar versão do Profit, tickers, horários e diferenças.

O nome Correlação descreve o estudo intermercados. As saídas são variações relativas e suas combinações. A comparação com a Aula 6 serve como referência funcional e visual.

[Especificação](spec.md) · [Conferência de séries](tasks/01-conferir-series-e-sessoes.md) · [Validação da tela](tasks/02-validar-cesta-e-tela.md) · [Aula 6](https://app.notion.com/p/AULA-6-4304c87fc98880e4b6e0ebcda2b37f7e)
