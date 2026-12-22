# 04 — Homologar divergências no Profit Pro

Status: ready-for-human

Dependência: [03 — Detector e regressão](03-divergencias-winfut.md).

## Aceite

- [ ] Compilar a revisão como Estratégia de Indicadores e registrar o SHA-256, build do Profit, ativo, período e parâmetros.
- [ ] Aplicar em janela percentual no WINFUT ou WING27, gráfico de 1 minuto, com os parâmetros padrão. Conferir divergências de alta e baixa em ISPFUT, grupos e médias. Habilitar os cinco ativos individuais e alternar para o modo conjunto; conferir a orientação visual inversa de DI e WDO.
- [ ] Conferir um pivô em platô, a ausência de segmentos nas linhas ocultas e a chave `MostrarDivergencias`. Testar diagnóstico e gráfico de outro ativo.
- [ ] Pausar o Replay antes da confirmação e avançar candle a candle. Conferir o momento da publicação, as coordenadas, permanência após recarga, duplicidade e sinais simultâneos. Verificar lacunas e troca de sessão. Comparar os valores dos plots e médias com a revisão anterior.

| Campo | Registro |
| --- | --- |
| SHA-256 do fonte conferido localmente | `8dc0329f4c09a4eee288fc5c56ac01c0d5c828d5607e5e8e8ee8e870922b9a27` |
| SHA-256 do fonte compilado | Revisão anterior `6f08d0da4d7cf8880a224313b9df70401067202ada63b83a6356699913ddafaa`, segundo retorno do operador; revisão corretiva pendente |
| Build, módulo e resultado de compilação | Build e módulo pendentes. Compilada a revisão anterior com avisos nas linhas 93 e 94; recompilar a revisão atual |
| Ativo, período, parâmetros e data | Pendente |
| Histórico e Replay | Pendente |

O operador informou `Código Compilado`, com advertências de acessos a contextos posicionais em condicionais e laços (Parser[93,32] e Parser[94,27], repetidas). A revisão corretiva substitui os acessos a `Date[1]` e `Time[1]` por séries próprias e passou na regressão local. A confirmação de ausência dos avisos requer a recompilação no Profit.

## Observação visual — antecipação da linha direta

O operador apresentou uma captura com máxima mais alta do WIN e máximo aparentemente inferior na linha ciano, cerca de quatro candles antes da máxima de preço correspondente. Com `ToleranciaBarras=2`, essa defasagem fica fora da janela de pareamento. Foi incluído um caso sintético com quatro candles de antecipação nos dois pares: a tolerância 2 omitiu a divergência e a tolerância 5 produziu o segmento baixista no grupo direto. A nova configuração publica nove candles após a origem do pivô de preço, com `PeriodoPivo=3`.

- [ ] Conferir o mesmo trecho no Profit com `ToleranciaBarras=5` e os demais parâmetros atuais. Registrar data, horário e coordenadas dos pivôs de preço e do grupo direto para determinar se os pares coincidem com os extremos visualmente observados.

Na captura subsequente, o operador informou ter ajustado a tolerância para 6. O cabeçalho visível termina em `Verdadeiro 3 2 60`, indicando tolerância 2 para aquela instância. Conferir se o ajuste foi aplicado à instância que desenha o grupo direto. Um segundo caso sintético demonstrou que, mesmo com tolerância 6, um topo interno de preço pode usar o segundo pivô da fonte antes do topo estrutural maior, sem gerar uma divergência. A hipótese foi incluída na regressão para reproduzir a regra de uso único; a causa do caso real ainda depende de confirmar a configuração no gráfico.

Na nova captura de 22/12/2026, em torno de 11h47, o cabeçalho confirma `3 6 60` e o segmento continua ausente. A revisão corretiva permite a reassociação estrutural de um pivô ainda sem sinal. A regressão que reproduz o topo intermediário passou após a alteração, também em sua versão altista e com verificação de publicação única.

- [ ] Recompilar a nova revisão e conferir o mesmo trecho com `PeriodoPivo=3`, `ToleranciaBarras=6` e `MaxBarrasEntrePivos=60`. A publicação ocorre dez candles depois da origem do segundo pivô de preço. Registrar a marcação esperada e observada no grupo direto, e a ausência de duplicação de sinal.

O operador confirmou que a divergência apareceu no grupo direto na revisão `0d8479658917c15347a32285a3f428a6724b925048146f57de04a8719cf18091`. A captura usa `3 4 60`; o rótulo aparece quando a queda da linha já avançou. O novo parâmetro de tolerância posterior permite reduzir a latência de oito para quatro candles e o rótulo usa a altura do pivô da linha.

- [ ] Recompilar a atualização e conferir o mesmo trecho com `PeriodoPivo=3`, `ToleranciaBarras=4` (ou 6 para maior distância anterior), `MaxBarrasEntrePivos=60` e `ToleranciaPosterior=0`. Confirmar a publicação antecipada e a posição vertical do texto no extremo ciano.
