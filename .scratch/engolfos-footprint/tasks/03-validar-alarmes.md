# 03 — Conferir os alarmes do Hebim ao vivo e em replay

Status: ready-for-human

Dependências: [01 — Compilar a regra e conferir os dados](01-validar-dados-e-compilacao.md) e [02 — Conferir as cores](02-validar-cores-e-replay.md).

- [ ] Gerar o arquivo com o exportador. Compilar como **Regra de Alarme** e configurar em **Gerenciador de Alarmes → Novo Alarme de Estratégia → Ao satisfazer condição**. Usar o mesmo vencimento, gráfico de 5 minutos e parâmetros da coloração. Conferir a configuração de som ou pop-up.
- [ ] Ao vivo, conferir compra, venda, classes coincidentes, desativação em `−2`, dois candles sinalizados consecutivos e reavaliações intrabar. Conferir carga e recarga silenciosas. Registrar a data e hora do candle e a cor observada no alarme.
- [ ] Em replay, registrar se o Gerenciador aceita o ativo em reprodução. Conferir uma notificação por candle na chegada do sucessor, carga inicial, recuo e salto. Registrar o resultado do Profit mesmo quando a simulação local passar.

| Campo | Evidência |
| --- | --- |
| SHA-256 da coloração | `5adda9a5b97b639088c7f7135437383de39a631ebeee2c14c9a52c4195239e5b` |
| SHA-256 do alarme exportado | `40cd79b66b68b25569210bb74e7397ff9db1d17d8b91bd7d0ec49d4afa52b3c9` |
| Versão do Profit, ativo, período e parâmetros | Pendente |
| Compilação e disparo ao vivo | Pendente |
| Seleção do ativo e disparo em replay | Pendente |

Na simulação local, o alarme reproduziu as cores da regra para reteste, divergência acumulada e sinais anteriores. Passaram os casos de prioridade, `−2`, carga inicial, candles consecutivos, recálculo, chegada tardia da primeira avaliação fechada, recuo e salto.

Na revisão da paleta fixa, a checagem executou 80 combinações de classe, lado e parâmetro. O alarme usou o mesmo verde ou vermelho da coloração, com disparo único, carga inicial silenciosa e desativação em `−2`.

[Exportador](../../../scripts/exportar-alarme-hebim-profit.ps1) · [Gerenciador de Alarmes](https://ajuda.nelogica.com.br/hc/pt-br/articles/360044481552-Gerenciador-de-Alarmes)
