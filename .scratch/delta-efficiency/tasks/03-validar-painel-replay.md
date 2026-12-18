# 03 — Validar painel, Replay e leitura por IA

Status: ready-for-human

Dependência: [02 — Compilar e conferir a fonte no Profit](02-validar-fonte-profit.md).

## Aceite

- [ ] Em WIN de 1 e 5 minutos, conferir histograma assinado, lado pela cor, marca de zero, lacuna e estados textuais. A última barra está em formação e os textos descrevem os cinco últimos candles fechados (DE-09).
- [ ] Conferir continuidade em Replay, reavaliação da mesma barra, virada de sessão e recarga. Comparar os cinco registros com uma captura anterior do mesmo ponto. Em caso de histórico corrigido, conferir novamente com os dados corrigidos.
- [ ] Capturar o painel no layout real em dois níveis de zoom. Ajustar recuo, fonte e cores, ou usar `ModoDesenhoPainel=1` se o `LineSegment` não for legível na janela própria. Conferir se a âncora do Plot 3 reserva a área de texto. Verificar que o box cabe, que a substituição de linhas não deixa textos antigos visíveis e que desligar o painel preserva o histograma.
- [ ] Fornecer as duas capturas a um agente com visão, pedir extração independente das cinco linhas e do diagnóstico e comparar cada campo com os valores mostrados. Conferir exatidão dos carimbos, sinais e números na precisão exibida, inclusive `NA`, `SIM` e `NAO`. Registrar qualquer recorte ou confusão de campos, corrigir e repetir (DE-10).

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 conferido no repositório | `273cf07c1dd76aaf3bbc91f5e8649bd4a8ebde1b6a88ac636f00e9867325f701` |
| SHA-256, versão e módulo | Pendente |
| Ativo, período, parâmetros, zoom e recuo | Pendente |
| Momento histórico / replay | Pendente |
| Capturas e resultado da extração | Pendente |
