# 01 — Conferir a âncora diária de SampleVWAP

Status: ready-for-human

Dependências: nenhuma.

[PRD](../prd.md) · [Especificação](../spec.md)

## Procedimento

Criar uma Estratégia de Indicadores temporária no Profit com este fonte de conferência.

```pascal
begin
  Plot(VWAP(1));
  Plot2(SampleVWAP(0));
  Plot3(SampleVWAP(0.50));
  Plot4(SampleVWAP(-0.50));
  Plot5(SampleVWAP(1.00));
  Plot6(SampleVWAP(-1.00));
  Plot7(SampleVWAP(1.50));
  Plot8(SampleVWAP(-1.50));
end;
```

- [ ] **CA1 e CA3.** Em 1 e 5 minutos, comparar os dois centros na primeira barra e em pelo menos um candle fechado mais tarde em cada um de dois pregões consecutivos. Os centros devem coincidir na precisão exibida e reiniciar na abertura dos dois dias.
- [ ] **CA2.** Em candles com dispersão positiva, conferir que os desvios emparelhados têm o mesmo módulo e que as distâncias de 0,50, 1,00 e 1,50 seguem a proporção 1:2:3, admitindo o arredondamento de exibição do Profit.

Se passar, alterar `UsarSampleVWAP` para `True` no fonte definitivo, atualizar seu SHA-256 e validar essa revisão na tarefa 02. Se a comparação falhar ou a função estiver indisponível, registrar a divergência e testar o cálculo por candle na tarefa 02.

## Evidência

| Versão do Profit | Ativo e período | Data e hora | VWAP(1) | SampleVWAP(0) | Afastamentos superiores e inferiores | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| Pendente | | | | | | |
