# 07 — Integrar Balança do Poder e controles de fonte

Status: ready-for-human (implementação e regressão locais concluídas).

- [x] AE-14/15. Implementar os controles independentes, chamadas nativas BOP, critérios e estados próprios. A fonte funciona sem dados de agressão. A configuração WW exibe diagnóstico de validação pendente até concluir a tarefa 06.
- [x] AE-17. Marcadores, painel e alertas por origem, agrupamento por tipo/lado e preservação da apresentação no modo padrão para delta/BOP.
- [x] Executar regressão de agressão e BOP, incluindo limites, lados espelhados, dados e configurações isolados, coincidências, histórico e Replay simulado. Executar o verificador estrutural e registrar SHA-256.
- [ ] Homologar BOP no Profit em 1 e 5 minutos com o mesmo período/tipo de média da interface nativa.

## Evidência da revisão

- Revisão inicial `e4c9a0eb574575c2c663422ff2101234ab2ba799ad1bce13e51ff9a9758b1797`: a compilação reportada pelo operador rejeitou chamadas a `TextoFontes` dentro de `RotuloConfirmacao` (linhas 252, 262 e 273).
- Revisão `3091b829dc2318dc2894cb71ad1717cc1afe194e148d4e52b5c4a75c621d8ae7`: as duas funções passaram a ser chamadas diretamente no bloco principal. Em gráfico WIN de 5 minutos, o operador observou `ABS+EXH V` repetido em praticamente todas as barras fechadas. O simulador local não reproduziu o sintoma, inclusive com o teste explícito de ausência de marcadores em barras sem confirmação.
- Fonte corrigido SHA-256: `bc54df4c72e769ca5745c6ff202e13d6c012441f7a85b6811975e36f778adbfe`. A rotina de marcadores agora usa diretamente o código terminal de confirmação e o índice do candidato anterior, com as funções de montagem de rótulo removidas. O texto é produzido somente quando há confirmação efetiva por fonte e lado.
- `node scripts/testar-regressao-absorption-exhaustion-confirmed.cjs`: 13 grupos passaram, incluindo os 8 grupos originais e 5 adicionais. A série BOP é simulada no limite da chamada nativa para testar o comportamento por candle; a paridade numérica com o Profit exige homologação.
- `./scripts/verificar-indicador.ps1 -Indicador absorption-exhaustion-confirmed`: passou na revisão corrigida; os 14 grupos de regressão passaram, incluindo a nova sequência com um único evento e todas as demais barras sem marcadores. A recompilação e a verificação visual do sintoma no Profit estão pendentes.
- Regressões existentes de CVD Divergence e Delta Efficiency: passaram.
- A revisão com Weis Wave interna da [tarefa 08](08-integrar-weis-wave.md) também passou nos casos de BOP e delta. A nova revisão deve ser usada na homologação.

### Homologação no Profit

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte compilado | Pendente |
| Versão, módulo e ativo WIN | Pendente |
| Gráficos de 1 e 5 minutos, parâmetros BOP 14/0 | Pendente |
| Comparação da BOP, marcadores, painel e Replay | Pendente |
