# 05 — Validar histórico, Replay, painel e calibração

Status: ready-for-human

Dependência: [04 — Compilar e conferir os dados no Profit](04-validar-fonte-profit.md).

## Aceite

- [ ] DPA-08 a DPA-11. Em WIN de 1 e 5 minutos, conferir histograma, cores, zero, aquecimento, lacunas e os cinco últimos candles fechados. Verificar que a barra atual permanece sem histograma provisório e a barra antecessora passa a aparecer no fechamento.
- [ ] Comparar a mesma sequência em histórico, Replay, reavaliações por tick e recarga, para dados e parâmetros iguais. Conferir estabilidade intra-barra e transições de sessão e de estado.
- [ ] Capturar o painel no layout real em dois níveis de zoom. Ajustar recuo, fonte e modo de desenho se necessário. Conferir que o box cabe, que as linhas se atualizam sem textos antigos e que sua ocultação preserva o histograma.
- [ ] Fornecer capturas a um agente com visão para extração independente. Comparar cada cabeçalho, carimbo, campo numérico, sinal, estado e diagnóstico às informações visíveis na precisão exibida. Registrar e corrigir eventuais recortes ou erros.
- [ ] Calibrar os cinco parâmetros em pregões distintos dos usados na conferência final. Registrar resultados positivos, negativos e discordâncias do modelo, com as agressões das duas janelas e o estado esperado e observado. Repetir a validação para cada revisão do fonte.

## Evidência

### Observação parcial no gráfico de 5 minutos

- Captura fornecida pelo usuário mostra WINFUT/WING27 em 5 minutos com duas instâncias do indicador na mesma janela: N=5 com `MostrarPainel=True` e N=3 com `MostrarPainel=False`. Ambas utilizam persistência de 60%, pressão mínima de 20%, variação de pressão de 10 p.p. e variação de cadência de 20%.
- O histograma apresenta barras predominantemente cinza-claro e algumas cinza-azuladas. Essas cores coincidem com `SEM_PERSISTENCIA` e `AQUECIMENTO` na paleta implementada. O box não é legível na captura. A sobreposição de duas instâncias e a ausência dos valores de P, Q e EST impedem confirmar o estado de cada barra individualmente.
- Conferência sugerida para isolar a causa: usar uma instância por janela, manter os parâmetros originais para ler P, Q e EST no box, e testar `MinPressaoPct=10` separadamente para verificar a sensibilidade. Usar `ModoDesenhoPainel=1` se o texto não aparecer no modo 0. O SHA-256 da estratégia efetivamente aplicada e a paridade com o Footprint ainda precisam ser confirmados.

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte conferido no repositório | `0abb9a0529535de98b862efc1f1eb53424f44103872cea43b97d4e4e51395693` |
| Revisão homologada, versão e módulo | Pendente |
| Ativo, período, parâmetros, zoom e recuo | Pendente |
| Momentos histórico / Replay | Pendente |
| Capturas, extração e resultados | Pendente |
| Calibração e revisão validada | Pendente |
