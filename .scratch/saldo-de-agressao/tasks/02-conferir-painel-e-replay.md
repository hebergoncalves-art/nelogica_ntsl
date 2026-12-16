# 02 — Conferir o painel e as transições em replay

Status: ready-for-human

Dependência: [01 — Compilar e conferir a fonte](01-compilar-e-conferir-fonte.md).

## Aceite

- [ ] **SA-01 a SA-05.** Em painel próprio, conferir altura desde zero, cores, sinal, texto, doji dos dois lados, lado isolado em zero, marcador de saldo zero e lacuna. Ligar a leitura detalhada e verificar que um caso de lacuna aparece como `Saldo indisponível`. Alterar uma cor e conferir que valor e estado são preservados. Trocar para um gráfico não temporal e verificar a mensagem de período.
- [ ] **SA-06.** Em replay, observar um candle com saldo positivo cruzando a abertura. Conferir as trocas de cor com `MostrarIntrabar=True`, o resumo provisório e a confirmação no candle original. Com o parâmetro desligado, conferir o mesmo fechamento na chegada do sucessor, inclusive após virar o dia. Atualizar ou recarregar o gráfico e conferir saída estável para os mesmos dados.
- [ ] **SA-07.** Se WINQ24 estiver disponível, comparar as quatro barras de 05/07/2024 em 5 minutos com a tabela do PRD. Se estiver indisponível, usar a captura como referência visual e usar os candles recentes da tarefa 01 para a comparação em contratos. Registrar valores integrais da fonte ao lado da apresentação arredondada da captura quando for possível.
- [ ] Conferir legibilidade do resumo da linha zero, do marcador neutro e dos rótulos no zoom de inspecionar um candle. Avançar várias barras e verificar que há um único resumo e que nenhum rótulo provisório permanece nos candles confirmados.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte verificado localmente | `5d5b1635eb8fbfe4d0f0d6f25a8e22bdff5ae42466c4978f00d80dc3b7aa38cb` |
| SHA-256 do fonte aplicado no Profit | Pendente |
| Versão do Profit Pro e módulo | Pendente |
| Ativo, período, data e parâmetros | Pendente |

| Caso | Data e horário | Esperado | Observado |
| --- | --- | --- | --- |
| SA-01 a SA-05 | | Conforme o PRD | Pendente |
| SA-06 | | Publicação confirmada no candle original | Pendente |
| SA-07 | | Cores e alturas coerentes com a captura, paridade em contratos no conjunto disponível | Pendente |

## Evidência local

O teste com candles simulados executou a lógica do fonte e passou em doze casos de classificação, incluindo saldo neutro, preços ou volumes inválidos e lacuna. Passaram também a troca de cor intrabar, a confirmação no candle original, a virada de sessão, o recálculo após correção simulada, a cor personalizada, o diagnóstico e a restrição de período. Uma mutação que removia o valor absoluto foi detectada pelo teste. A renderização, a execução e a fonte de mercado reais ficam para o Profit.

[PRD](../prd.md) · [Replay de Mercado](https://ajuda.nelogica.com.br/hc/pt-br/articles/360043469772-Replay-de-Mercado)
