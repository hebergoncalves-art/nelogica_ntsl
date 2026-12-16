# 02 — Conferir a grade, a virada e o replay

Status: ready-for-human

Dependência: [01 — Compilar e conferir as referências](01-validar-referencias.md).

- [ ] **DV-02.** Conferir os valores da tabela da [especificação](../spec.md) e as mensagens de erro. Em WIN, conferir o incremento de 5 pontos com e sem alinhamento. Comparar o valor teórico ao preço desenhado e ao exibido na legenda.
- [ ] **DV-03.** Em 60 e 600 minutos, confirmar a aparência, a grade mensal de 21 níveis, a legenda discreta do zero e a inexistência de diagonais em três ciclos consecutivos, inclusive quando o conjunto inicial voltar a ser usado. Conferir um ciclo de candle único e recarregar o gráfico. Caso o build conecte os conjuntos ou deixe de desenhar um nível isolado, registrar a ocorrência e testar `LineSegment` com preço constante e datas e horas limitadas ao ciclo.
- [ ] **DV-03.** Conferir cor e espessura nos dois conjuntos, inclusive acima do plot 4. A documentação publicada para as funções de estilo descreve os quatro primeiros plots. Se o build limitar os estilos da grade, verificar o ajuste na aba Aparência. Registrar a falha se as propriedades também não oferecerem o resultado esperado. [Referência de cor](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL_EN.pdf#page=201) · [Referência de espessura](https://downloadserver-cdn.nelogica.com.br/content/profit/manual_ntsl/ManualNTSL.pdf#page=202)
- [ ] **DV-04.** Comparar com WINV25 em 01/09/2025 e o zero de 144.095, com a série e os ajustes da aula quando disponíveis. Caso a plataforma peça `WINFUT` no Replay, registrar a série requisitada e conferir os valores contra o fechamento anterior daquela série. Registrar as diferenças da comparação com a aula à parte. Repetir a virada em pregão com histórico disponível se necessário.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 | `031904e8df64dc2cbcd656436c40a73bb10ddffc1d32e394f98622321397ae0c` |
| Build e licença | Pendente |
| Ativo, contrato ou série, ajustes e período gráfico | Pendente |
| Parâmetros, data, horário, valores esperados e observados | Pendente |
| Estilos, visibilidade com um candle, virada e replay | Pendente |

O teste local executou o fonte em um subconjunto simulado de NTSL. Passaram 13 grupos de cenários, incluindo os 21 valores do preset, os dois conjuntos de plots, os parâmetros inválidos, o alinhamento ao tick e a independência do diagnóstico. A renderização e o Replay ficam para esta tarefa.

[Replay de Mercado](https://ajuda.nelogica.com.br/hc/pt-br/articles/360043469772-Replay-de-Mercado) · [PRD](../prd.md)
