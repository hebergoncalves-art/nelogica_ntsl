# 01 — Validar o histograma de volume colorido

Status: ready-for-human

[PRD](../prd.md) · [Especificação](../spec.md) · [Fonte NTSL](../../../src/indicadores/volume-colorido.ntsl)

## Critérios e procedimento

- [ ] **VC-1 e VC-4.** Criar e compilar uma Estratégia de Indicadores no Profit Pro. Inserir o indicador em uma janela própria. Conferir barras uniformes de valor 1 por padrão e repetir com `BarrasUniformes=False`, comparando a altura das barras fechadas com o volume financeiro nativo.
- [ ] **VC-2.** Comparar o volume financeiro do candle atual com a média dos `nmedia` candles anteriores. Conferir as cores das três faixas e os dois limites inclusivos.
- [ ] **VC-1 e VC-2.** Aplicar a regra original aos candles de preço e o indicador de volume colorido ao painel próprio, sem adicionar a regra externa ao seu plot. Conferir a coincidência de cores nos candles de expansão após os 60 candles de aquecimento, incluindo pelo menos um candle destacado durante o dia além da abertura. Alternar `BarrasUniformes` e conferir que as cores permanecem iguais.
- [ ] **VC-3.** Conferir os alertas durante o replay ou a atualização ao vivo com `AlertVolumeLimao=1` e repetir com `AlertVolumeLimao=0`. Verificar a ausência de alertas nas barras com referência indisponível ou zero.
- [ ] **VC-4.** Registrar os resultados observados, inclusive em caso de restrição do Profit à emissão de alertas pelo indicador.

## Evidência

| Campo | Registro |
| --- | --- |
| Revisão SHA-256 | `41026045060b12a9878a7ca6ccd3fab3055c1c198da862995acf5ebbf49a7459` |
| Estrutura local | Conferida com `./scripts/verificar-indicador.ps1 -Indicador volume-colorido` |
| Versão do Profit Pro | Pendente |
| Ativo e período gráfico | Pendente |
| Parâmetros | `nmedia=60`, `AlertVolumeLimao=1`, `BarrasUniformes=True` por padrão; repetir nos dois modos e com alerta opcional desligado |
| Compilação | Pendente |
| Valores, cores e alertas observados | Pendente |

O usuário confirmou que a regra de coloração original sinaliza outros candles durante o dia quando aplicada ao gráfico de preço. A captura do histograma auxiliar mostra barras uniformes com uma única barra destacada no trecho visível. A conferência da revisão com coloração integrada permanece pendente.
