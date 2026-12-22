# PRD — LTA, LTB e canais em três escalas

## Objetivo

Exibir automaticamente linhas de tendência de alta e de baixa e seus canais paralelos no gráfico temporal do Profit Pro. Cada escala acompanha suas próprias estruturas, inclusive quando uma tendência e uma correção coexistem.

As decisões de produto foram acordadas no [planejamento](../canais-estruturais/plano-lta-ltb.md).

## Critérios de aceitação

- **LT-01** — Pivôs relevantes por janela simétrica configurável, independente para cada escala (20/10/5 inicialmente, por lado). Usar candles fechados e publicar após a confirmação.
- **LT-02** — Exibir até seis canais simultâneos, LTA e LTB em cada escala, cada um com visibilidade independente. A formação exige somente dois fundos estritamente ascendentes ou dois topos estritamente descendentes confirmados.
- **LT-03** — A reta estrutural toca as duas âncoras. A paralela oposta usa o maior afastamento vertical das máximas (alta) ou mínimas (baixa) no intervalo das âncoras. A largura fica fixa até a alteração do par. O centro, quando exibido, ocupa 50% da largura.
- **LT-04** — Reajustar a geometria com novos extremos relevantes, inclusive correções internas protegidas. Promover a proteção por BOS e invalidar por fechamento além do nível protegido. Toque e pavio preservam a estrutura. Cada sentido e escala mantém seu estado.
- **LT-05** — Cada canal oferece 0 a 5 projeções acima e abaixo, com centros opcionais independentes do centro original, sem duplicar bordas compartilhadas. Projeções preservam a largura e inclinação. Os canais e centros começam habilitados e as projeções começam em zero. Cor e espessura configuráveis por canal.
- **LT-06** — Reconstruir o mesmo estado com os mesmos candles fechados, inclusive em Replay e recálculo intrabar. Exibir apenas os canais vigentes e suas projeções, com extrapolação à direita. Verificar paralelismo, troca dos desenhos e múltiplas linhas no Profit.

## Entregas

- [Especificação](spec.md)
- [Motor e regressão](tasks/01-motor-e-regressao.md)
- [Homologação no Profit](tasks/02-validar-profit.md)
