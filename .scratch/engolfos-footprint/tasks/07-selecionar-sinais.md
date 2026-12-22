# 07 — Seleção de sinais após avaliação do operador

Status: validada localmente

Dependência: [06 — Habilitação independente](06-habilitar-sinais.md).

## Critérios

- [x] Retirar Delta + Volume, Divergência após dois deltas, Reteste, Liquidity Grab, Deslocamento, Engolfo de corpo e Pin Bar, inclusive entradas, variáveis, cálculo e publicação.
- [x] Manter os sete sinais escolhidos, com chaves booleanas individuais e cores existentes.
- [x] Restringir TRI e DPD ao intervalo de cinco minutos. Preservar a classificação distinta de TRI e DES, inclusive fora do intervalo autorizado para TRI.
- [x] Inverter a direção do Drible clássico e confirmado. Direção publicada invertida governa cor, rótulo, confluência, conflito e alarme.
- [x] Verificar PA-01 a PA-12, classes de fluxo remanescentes, períodos, habilitação, recarga e geração do alarme no simulador local.

## Evidência local

- Fonte `62966289f9c6ca3c42603dd118945e3e584d7cb75cc543f478122b896d6f1935`.
- Alarme exportado `9cfc835baf3120292c1e74f91a92a60eabfb247d3b0ae2289d0d5073bedca73c`.
- Verificação estrutural e regressão do NTSL passaram. A regressão cobre 1, 2, 3, 5, 10 e 15 minutos, sete sinais restantes, ausência dos sete removidos, cores, Drible invertido, Inside Bar, confluência, conflitos e equivalência do alarme exportado.

[Homologação no Profit](05-validar-price-action-profit.md).
