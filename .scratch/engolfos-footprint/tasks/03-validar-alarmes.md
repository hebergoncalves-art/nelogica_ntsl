# 03 — Conferir os alarmes do Hebim ao vivo e em replay

Status: ready-for-human

Dependências: [01 — Compilar a regra e conferir os dados](01-validar-dados-e-compilacao.md) e [02 — Conferir as cores](02-validar-cores-e-replay.md).

- [ ] Gerar o arquivo com o exportador. Compilar como **Regra de Alarme** e configurar em **Gerenciador de Alarmes → Novo Alarme de Estratégia → Ao satisfazer condição**. Usar o mesmo vencimento, gráfico de 5 minutos e parâmetros da coloração. Conferir a configuração de som ou pop-up.
- [ ] Ao vivo, conferir compra, venda, direção invertida do Drible, classes coincidentes, confluência, conflito silencioso, TRI e DPD apenas em cinco minutos, desativação e reavaliações intrabar. Conferir carga e recarga silenciosas. Registrar a data e hora do candle e a cor observada no alarme.
- [ ] Em replay, registrar se o Gerenciador aceita o ativo em reprodução. Conferir uma notificação por candle na chegada do sucessor, carga inicial, recuo e salto. Registrar o resultado do Profit mesmo quando a simulação local passar.

| Campo | Evidência |
| --- | --- |
| SHA-256 da coloração | `62966289f9c6ca3c42603dd118945e3e584d7cb75cc543f478122b896d6f1935` |
| SHA-256 do alarme exportado | `9cfc835baf3120292c1e74f91a92a60eabfb247d3b0ae2289d0d5073bedca73c` |
| Versão do Profit, ativo, período e parâmetros | Pendente |
| Compilação e disparo ao vivo | Pendente |
| Seleção do ativo e disparo em replay | Pendente |

Na simulação local, o alarme reproduziu as cores da regra para reteste, divergência acumulada e sinais anteriores. Passaram os casos de prioridade, `−2`, carga inicial, candles consecutivos, recálculo, chegada tardia da primeira avaliação fechada, recuo e salto.

Na revisão anterior da paleta fixa, a checagem executou 80 combinações de classe, lado e parâmetro. Na revisão Price Action, a geração e execução simulada do alarme passou nas classes então disponíveis. Na revisão atual, o alarme exportado passou nos sete sinais selecionados, Drible invertido, restrição de período, conflito silencioso, personalização, desativação e disparo único.

[Exportador](../../../scripts/exportar-alarme-hebim-profit.ps1) · [Gerenciador de Alarmes](https://ajuda.nelogica.com.br/hc/pt-br/articles/360044481552-Gerenciador-de-Alarmes)
