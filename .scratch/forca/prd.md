# PRD — Força intermercados

Exibir em histograma o movimento percentual ponderado dos ativos da cesta no candle de 1 minuto. A v1 é uma estimativa para o perfil Índice. A cesta tem pesos configuráveis e o indicador funciona sem instalar Correlação.

## Telas

- **Operacional.** Nova janela abaixo de [Correlação](../correlacao/prd.md), com a mesma escala de tempo, eixo percentual próprio e linha zero. Barras brancas acima de zero, roxas abaixo e ponto neutro para um zero calculado. A tela distingue um zero de uma lacuna.
- **Diagnóstico.** Selecionar um componente da cesta para inspecionar fechamento anterior, atual, retorno e contribuição normalizada. Comparar com seu gráfico individual no mesmo minuto.

## Aceite

- **FOR-1.** Somar as contribuições orientadas usando cinco pesos positivos explícitos e reproduzir os casos sintéticos.
- **FOR-2.** Publicar barras fechadas de 1 minuto de 10h05 a 16h50, inclusive. Exigir dois candles de minutos consecutivos da mesma sessão.
- **FOR-3.** Suprimir o cálculo quando o perfil, os pesos ou os dados exigidos estiverem indisponíveis. Distinguir ausência e zero e manter o diagnóstico disponível para checagem.
- **FOR-4.** Conferir histórico, atualização ao vivo e a referência visual da Aula 6. Homologar a estimativa pela fórmula especificada. A paridade numérica com a aula depende da fórmula, dos pesos e dos dados do original.

[Especificação](spec.md) · [Validação do histograma](tasks/01-conferir-histograma-e-diagnostico.md) · [Aula 6](https://app.notion.com/p/AULA-6-4304c87fc98880e4b6e0ebcda2b37f7e)
