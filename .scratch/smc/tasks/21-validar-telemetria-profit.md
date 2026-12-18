# 21 — Validar o painel de telemetria no Profit Pro

Status: ready-for-human

Para a revisão com fonte 10 e resumo compacto, usar a [tarefa 23](23-validar-legibilidade-profit.md).

Depende da [tarefa 20](20-telemetria-candle-fechado.md). O usuário opera o Editor de Estratégias e o Replay.

1. Colar a variante `smc-telemetria-indicador-r2.ntsl`, gerada com `exportar-smc-profit.ps1 -Tipo Indicador`, em uma estratégia de indicador. Usar **Verificar Sintaxe** e registrar o resultado. No WIN de 5 minutos, usar `ModoFaixaOB=0`, `MostrarTelemetria=True` e ativar as três VWAPs. Conferir fonte e margem direita em dois níveis de zoom, as quatro páginas e a remoção do bloco ao desligar a opção. Verificar que as linhas do bloco antigo desaparecem na virada. Guardar uma captura de cada página legível em tamanho normal.
2. Avançar um candle de cada vez e capturar o painel antes e depois da virada. Comparar com a recarga do mesmo trecho. Registrar pivô que exige candles à direita, falso rompimento intrabar, qualificação tardia e a diferença entre origem, confirmação e publicação.
3. Conferir o caso em que só o pavio toca a VWAP, o caso sem interseção e a troca de âncora. Comparar o valor com o plot do candle avaliado e verificar a posição do fechamento. Conferir um módulo desativado e um módulo habilitado sem evento.
4. Comparar desenhos e alertas com a revisão de referência e verificar ausência de telemetria nos modos de faixa 1 a 4.

## Histórico de compilação

Na tentativa anterior, o Profit reportou `Parser[888,15]` com `Função ou variável inválida: SMCAguardando`, seguido de `Parser[904,1]` com `O código deve começar com begin`. A nova revisão consulta os rótulos de ruptura e zona no bloco principal. O simulador reproduziu a rejeição da referência na revisão anterior e conferiu a correção localmente. A nova tentativa no Editor continua pendente.

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte de referência | `26ea8fc3efa93e431c5ac68a035baa86dedb0be8cf9ccc623416fda30f17dbb2` |
| SHA-256 da variante Indicador r2 | `df2d75afe419522f337b9be780ffb32758a29626005a9ff49bbf2a07f3607de9` |
| SHA-256 do fonte compilado | Pendente |
| Versão do Profit Pro | Pendente |
| Ativo e período | WIN 5 min proposto |
| Parâmetros e intervalo do Replay | Pendente |
| Resultados esperados e observados | Pendente |
| Compilação | Pendente |
