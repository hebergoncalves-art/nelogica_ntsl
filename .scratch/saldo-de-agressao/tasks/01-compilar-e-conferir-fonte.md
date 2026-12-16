# 01 — Compilar e conferir a fonte no Profit Pro

Status: ready-for-human

Dependências: fonte disponível no repositório.

## Aceite

- [ ] Criar a Estratégia de Indicadores **Saldo de Agressão por Candle**, colar o fonte, compilar e aplicar ao gráfico com **Inserir Nova Janela**. Registrar a versão em uso, o módulo Tape Reading e o SHA-256.
- [ ] Com `DiagnosticoFonte=True`, conferir os volumes de cada lado e o delta de pelo menos dez candles fechados de WIN em **5 minutos**. Incluir abertura, meio, fim de sessão e primeiro candle da sessão seguinte. Usar o Footprint em **Quantidade**, com mesmo contrato, agregação, horário e filtros de negócios. Este passo cobre a fonte de SA-01 a SA-07.
- [ ] Repetir a comparação nos mesmos candles em replay. Exigir igualdade em contratos para compra, venda e delta dos candles comparáveis. Registrar lacunas e discrepâncias e conservar a tarefa pendente se as séries divergirem com as configurações alinhadas.

## Evidência

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte conferido no repositório | `5d5b1635eb8fbfe4d0f0d6f25a8e22bdff5ae42466c4978f00d80dc3b7aa38cb` |
| SHA-256 do fonte compilado no Profit | Pendente |
| Versão do Profit Pro e módulo | Pendente |
| Resultado da compilação | Pendente |
| Ativo e período | Vencimento de WIN a registrar, 5 minutos |
| Parâmetros | `DiagnosticoFonte=True`, demais padrões |
| Sessões, horários e filtros | Pendente |

| Modo, data e hora de início | Compra / venda / delta do Footprint | Compra / venda / delta observados | Resultado |
| --- | --- | --- | --- |
| Pendente | | | |

O verificador local confirmou a estrutura e a revisão da entrega. A unidade e a cobertura dependem da comparação com o Footprint.

[Fonte](../../../src/indicadores/saldo-de-agressao.ntsl) · [Especificação](../spec.md) · [Editor de Estratégias](https://ajuda.nelogica.com.br/hc/pt-br/articles/9165042993691-Editor-de-Estrat%C3%A9gias-Crie-estrat%C3%A9gias-pr%C3%B3prias-atrav%C3%A9s-do-Profit)
