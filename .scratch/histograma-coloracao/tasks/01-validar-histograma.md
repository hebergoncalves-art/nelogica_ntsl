# 01 — Validar o histograma no Profit

Status: ready-for-human

- [ ] Compilar o [fonte NTSL](../../../src/indicadores/histograma-coloracao.ntsl) como Estratégia de Indicadores.
- [ ] Inserir em uma janela própria, reduzir a altura do painel e conferir barras uniformes de valor 1 e espessura fina.
- [ ] Aplicar uma regra de coloração ao histograma e conferir se as barras recebem as cores esperadas.

| Evidência | Registro |
| --- | --- |
| Revisão SHA-256 | `458094608e3fb5fa8c8d0c251b224bb357cef4930cfeb8d583bbd3e582d44296` |
| Estrutura local | Conferida com `./scripts/verificar-indicador.ps1 -Indicador histograma-coloracao` |
| Versão do Profit Pro | Pendente |
| Ativo e período gráfico | Pendente |
| Parâmetros | Sem parâmetros |
| Compilação e resultado observado | Pendente |

O usuário aplicou a regra original de volume ao histograma e informou que apenas o primeiro candle do dia foi destacado, embora a mesma regra funcione no gráfico de preço. A verificação de uma regra externa continua aberta. Para o caso específico de volume, o [indicador de volume colorido](../../volume-colorido/prd.md) oferece barras uniformes com coloração integrada.
