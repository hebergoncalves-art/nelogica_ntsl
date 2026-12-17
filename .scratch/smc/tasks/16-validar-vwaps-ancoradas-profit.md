# 16 — Validar as VWAPs ancoradas no Profit Pro

Status: ready-for-human

Depende da [tarefa 15](15-vwaps-ancoradas.md). O usuário opera o Editor de Estratégias e o Replay para validar a revisão indicada no registro abaixo, que já inclui a parametrização padrão mais recente do SMC.

A revisão de referência passou nos 99 cenários do simulador. V02 cobre Grab e Sweep por fonte nos dois lados, e V05 verifica que uma captura interna preserva a âncora até a próxima captura externa. Os 203 parâmetros do perfil fornecido continuam no bloco `input` do fonte.

## Aceitação

- [ ] Compilar o `smc.ntsl` no Editor de Estratégias. Aplicar sobre o preço no modo 0 e conferir os parâmetros desligados por padrão. Ativar cada opção isoladamente e depois as três juntas. No modo de faixa, conferir que as linhas ficam ocultas.
- [ ] Conferir BOS externo de alta e baixa, Grab e Sweep de Swing externo ou EQH/EQL em BSL e SSL, e a troca entre topo e fundo do Swing. Para BOS qualificado com atraso e Sweep com recuperação posterior, conferir que o primeiro valor já conta as barras desde o evento de origem, sem trecho desenhado antes da publicação.
- [ ] No Replay, confirmar que a linha rosa mantém a âncora durante uma captura apenas interna e muda de trecho na próxima captura elegível. Em um nível com fontes interna e externa no mesmo preço, conferir que há uma única troca se a fonte externa foi tomada.
- [ ] Comparar valores com uma soma manual de `HLC3 × Quantity` dividida pela quantidade total. Conferir que sessões consecutivas preservam a âncora e que a mudança de âncora interrompe a ligação visual entre trechos.
- [ ] No Replay, conferir a atualização na barra em formação e repetir com os marcadores de liquidez ocultos. Conferir que a recarga reproduz as mesmas âncoras nos candles fechados.

## Registro da sessão

Preencher após a execução no Profit.

| Campo | Registro |
| --- | --- |
| SHA-256 de referência para compilação | `87b4ce949fdf48d6aebbd447c5ec72c141eb281edf63835ead10e7b6546857fe` |
| SHA-256 do fonte compilado | Pendente |
| Versão do Profit Pro | Pendente |
| Ativo e período gráfico | Pendente |
| Parâmetros e intervalo do histórico ou Replay | Pendente |
| Resultado esperado e observado por cenário | Pendente |
| Compilação | Pendente |
