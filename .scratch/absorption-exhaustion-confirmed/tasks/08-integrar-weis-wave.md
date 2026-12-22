# 08 — Consolidar e integrar Weis Wave

Status: ready-for-human (implementação e regressão locais concluídas).

Dependência: [07](07-integrar-bop.md). A [06](06-sonda-weis-wave.md) é apenas referência comparativa após a autorização da implementação causal interna.

O operador testou `HabilitarWeisWave(True)` e `PeriodoWeisWave(3)` em 1 e 5 minutos e relatou ausência de marcadores na revisão que continha o diagnóstico `AGUARDANDO_VALIDACAO_FONTE`. Autorizou a implementação causal interna, período 3, ondas confirmadas, reação de preço e parâmetros ajustáveis.

- [x] AE-16. Fixar a regra de identificação causal de ondas, critérios de força/avanço, referências, limiares e comportamento no limite do prazo na especificação atualizada.
- [x] Acrescentar os quatro slots de fonte WW e suas métricas. Publicar a reação apenas quando a onda e a reação estiverem observáveis, incluindo a situação em que a reação precede a confirmação da onda.
- [x] AE-14/17. Conferir as oito combinações de fonte, coincidências e isolamento entre fontes, marcadores e alertas. Registrar a regressão e SHA-256.
- [ ] AE-13/16. Compilar e homologar WW interna no Profit com WIN de vencimento fixo em 1 e 5 minutos, parâmetros padrão e pelo menos cinco ondas anteriores válidas do mesmo lado. Verificar `WW ABS C/V`, `WW EXH C/V`, momento da publicação, origem, reação, recarga e Replay. Registrar diferenças frente à Weis Wave nativa quando utilizada como referência visual.

## Evidência local

- Fonte SHA-256: `7a1fa25e476f837c7bf29a6b083e547fba31bbaf793607eb580e011ff3af8643`.
- `node scripts/testar-regressao-absorption-exhaustion-confirmed.cjs`: 20 grupos passaram. Os casos WW cobrem ambos os lados, períodos de 1 e 5 minutos, parâmetros padrão, aquecimento, reação anterior ou posterior à confirmação da onda, expiração, lacunas de fluxo, configuração isolada, saldo contrário, todas as combinações de fontes, coincidência tripla e alertas únicos.
- `./scripts/verificar-indicador.ps1 -Indicador absorption-exhaustion-confirmed`: passou.
- As regressões existentes de CVD Divergence e Delta Efficiency passaram.

| Campo | Registro |
| --- | --- |
| Revisão compilada no Profit | Pendente |
| Versão e módulo | Pendente |
| Ativo e período | Pendente |
| Parâmetros, exemplos, sinais observados e Replay | Pendente |

## Evidência visual parcial do operador

O operador apresentou captura do gráfico com a Weis Wave nativa de período 3 e dois marcadores WW internos. `WW EXH C` coincide visualmente com uma onda vendedora menor que a onda anterior e uma reação compradora. `WW ABS C` aparece durante uma onda vendedora ainda crescente no histograma nativo, o que indica segmentação distinta entre as duas versões. A captura confirma que os marcadores chegam ao gráfico do Profit. Os horários, parâmetros efetivos, métricas da onda interna, revisão compilada e teste de Replay ainda precisam ser registrados para validar os dois eventos.
