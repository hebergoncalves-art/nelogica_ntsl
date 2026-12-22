# 02 — Compilar e conferir a série CVD

Status: ready-for-human

Dependência: [01 — Detecção e regressão local](01-deteccao-e-regressao.md).

A revisão mais recente acrescenta RSI e BOP. A homologação do fonte atual e a paridade CVD seguem também na [tarefa 06](06-homologar-fontes-no-profit.md). O SHA-256 abaixo identifica a revisão anterior.

## Histórico de compilação

- A revisão anterior `20aac63b78e7331439876619739ca955f1121117b54877a8fb54b4f1556bb74a` compilou no Profit, conforme retorno do operador, com avisos de contextos posicionais dentro de condicionais nas linhas 189, 190, 233 e 234. A captura mostrou ausência de sinal no topo final. A [tarefa 04](04-corrigir-referencia-estrutural.md) registra a análise e a revisão corretiva.

## Aceite

- [ ] CVD-08. Compilar `src/indicadores/cvd-divergence.ntsl` como Estratégia de Indicadores. Registrar build, módulo e SHA-256 do fonte compilado.
- [ ] Comparar `ModoExibicao=1`, `TipoCVD=1`, com os fechamentos do Cumulative Delta nativo em quantidade no mesmo ticker. Conferir dez candles de cada período (1 e 5 min), incluindo agressão positiva, negativa, zero líquido e abertura do pregão. Registrar valores e eventual diferença de base.
- [ ] Comparar virada de pregão, reinício, lacunas e recarga. Verificar acesso a extremos intrabar do CVD e registrar diferenças para o fechamento escalar usado.
- [ ] Conferir unidades selecionadas. Repetir a comparação em financeiro e negócios se disponíveis.

| Campo | Registro |
| --- | --- |
| Revisão local | Diretório de trabalho sobre `5ad6392` |
| SHA-256 conferido no repositório | `e0bd151e1adfb2a9455359f8e723fdc7b4b05a348e2e39614f40656c40519c43` |
| SHA-256 do fonte compilado | Pendente |
| Versão do Profit, módulo e resultado | Pendente |
| Ativo, período, data e parâmetros | Pendente |
| Paridade com CVD nativo | Pendente |
