# 27 — Validar VWAPs estrutural e de OB swing no Profit Pro

Status: ready-for-human

Depende da tarefa [26](26-vwap-bos-estrutural-ob-qualificado.md).

- [ ] Compilar o fonte da revisão registrada e ativar cada opção isoladamente e ambas em conjunto no gráfico de 60 minutos.
- [ ] Conferir os dois modos de BOS em alta e baixa, incluindo deslocamento rápido e atraso de qualificação.
- [ ] Conferir cada OB swing qualificado e seu peso acumulado desde a origem, inclusive múltiplas linhas, limite configurado e remoção do OB.
- [ ] No Replay e após recarga do mesmo histórico, conferir a publicação causal, a estabilidade de candles fechados e a ausência de ligações artificiais das linhas.
- [ ] Registrar versão do Profit, ativo, período, parâmetros, datas do histórico, SHA-256, resultados esperados e observados.

## Revisão para homologação

Fonte `src/indicadores/smc.ntsl`, SHA-256 `da61cf8a7669743155d65d62067b0da22e0ef87a4a685f47d8ae7ace613951c6`. Regressão local com 122 cenários aprovada.

Configuração do caso inicial de 60 minutos: `MostrarVWAPBOS=True`, `ModoAncoraVWAPBOS=1`, `MostrarVWAPOBSwingQualidade=True`, `MinDispVWAPOB=1.0`, `MinCorpoVWAPOB=0.65`, `MinRVOLVWAPOB=1.20` e `QuantidadeBlocosSwing=5`. Repetir com `ModoAncoraVWAPBOS=0` e com cada uma das duas opções de VWAP desligada.

| Campo | Registro |
| --- | --- |
| SHA-256 compilado | Pendente |
| Versão do Profit Pro | Pendente |
| Ativo, período e histórico | Pendente |
| Parâmetros efetivos | Pendente |
| Compilação e casos observados | Pendente |

## Relato de conferência do gráfico

O usuário apresentou um gráfico de 60 minutos e relatou ter habilitado o modo estrutural de BOS e a VWAP Swing. Observou apenas a linha BOS e esperava que ela iniciasse visualmente no extremo. A versão, a revisão compilada, o ativo e o conjunto completo de parâmetros ainda não foram informados. A solicitação de uma linha para cada OB swing foi incorporada à [tarefa 28](28-vwap-todos-ob-swing.md), com nova revisão a validar.

## Nova revisão para homologação

SHA-256 `411a3d7be3986619f4202fe4a0575fefcb3159dd42ba3e3d5cefa1b9e2924d31`. Regressão local de 124 cenários aprovada. Repetir os casos anteriores nesta revisão e conferir adicionalmente:

- [ ] `MostrarVWAPTodosOBSwing=True`, `MostrarVWAPOBSwingQualidade=False`, `MostrarBlocosSwing=True`, `QuantidadeBlocosSwing=5`, `MostrarVWAPSwing=False`. Conferir as VWAPs dos OBs swing publicados ativos de compra e venda, inclusive os fora do filtro de qualidade.
- [ ] Ativar simultaneamente o modo de qualidade e confirmar ausência de linhas duplicadas. Depois desligar o modo todos e conferir novamente o filtro de qualidade.
- [ ] No Replay, conferir que o primeiro valor da VWAP de BOS no modo 1 e das VWAPs de OB inclui a origem histórica do cálculo, com a linha disponível a partir da publicação do evento.

## Revisão com traçado desde a origem do OB Swing

Na [sonda 29](29-validar-tracado-vwap-origem.md), a captura do usuário confirmou o desenho das três chamadas fixas e a sobrescrita das duas primeiras chamadas em laço. A [tarefa 30](30-implementar-tracado-vwap-origem.md) implementou uma reserva de 400 chamadas independentes. SHA-256 `8fd17a6377c7c42899eaa7ff98c83654cad48d6c2ffd10ab9559052d0cfb477f`, regressão local de 126 cenários aprovada.

- [ ] Recompilar esta revisão do SMC. Usar `MostrarVWAPTodosOBSwing=True`, `DesenharVWAPOBDesdeOrigem=True`, `QuantidadeBlocosSwing=5` e `MostrarBlocosSwing=True` no gráfico de 60 minutos.
- [ ] Conferir que cada curva ativa inicia no primeiro candle com peso disponível desde a origem do respectivo OB, conecta-se ao plot publicado e conserva a cor da direção.
- [ ] No Replay, verificar que o trecho retrospectivo aparece somente após a confirmação e que os valores históricos dos plots permanecem idênticos. Conferir a substituição e a remoção dos segmentos quando sair um OB da seleção e testar `DesenharVWAPOBDesdeOrigem=False`.
- [ ] Registrar a capacidade efetiva do renderizador para múltiplas linhas, a versão do Profit e a captura com as curvas completas.

## Relato em 1 minuto e sincronização dos OBs visíveis

O usuário enviou captura do gráfico de 1 minuto com `MostrarVWAPTodosOBSwing=True`, `DesenharVWAPOBDesdeOrigem=True`, `MostrarVWAPOBSwingQualidade=False` e as três VWAPs de eventos desabilitadas. Várias caixas de OB estavam no gráfico, com uma curva verde dominante e poucas curvas visíveis. A quantidade de Swing configurada e a versão do Profit não constam da captura. A [tarefa 32](32-sincronizar-vwap-ob-visiveis.md) passa a usar a lista confirmada que também desenha as caixas Swing e inclui identificação por rank e orçamento ajustável de segmentos.

Nova revisão SHA-256 `75ccba974a78d17ff798ee92aed0a6006afca4390bac1e342e2a775041e3da5f`, com 128 cenários locais aprovados.

- [ ] Recompilar e reaplicar no gráfico de 1 minuto. Usar `MostrarBlocosSwing=True`, `MostrarVWAPTodosOBSwing=True`, `DesenharVWAPOBDesdeOrigem=True`, `MaxSegmentosVWAPOB=60` e a quantidade desejada de OB Swing.
- [ ] Conferir que cada caixa marcada `OB S1`, `OB S2` etc. tem a curva de mesmo índice `VWAP S1`, `VWAP S2` etc. e a cor correta. Conferir a atualização simultânea dos dois conjuntos na abertura do candle seguinte à confirmação ou invalidação.
- [ ] Se houver limitação de renderização, repetir com `MaxSegmentosVWAPOB=20` e, para isolar uma chamada por OB, com orçamento igual à quantidade configurada de OBs Swing. Registrar qual orçamento permite todas as curvas completas e a capacidade prática da versão instalada.

### Evidência enviada pelo usuário

As três capturas mostram múltiplas VWAPs verdes e vermelhas, incluindo gráfico de WIN em 5 minutos. A tela de parâmetros registra `MostrarVWAPBOS=False`, `MostrarVWAPSweep=False`, `MostrarVWAPSwing=True`, `MostrarVWAPOBSwingQualidade=False`, `MostrarVWAPTodosOBSwing=True` e `DesenharVWAPOBDesdeOrigem=True`. A quantidade configurada de OBs, a versão do Profit e o SHA do fonte compilado não aparecem nas imagens. A VWAP amarela corresponde à opção Swing habilitada.

O gráfico também exibe trechos verdes/vermelhos históricos interrompidos. O desenho retrospectivo por `LineSegment` acompanha os OBs selecionados no momento, ao passo que os plots normais permanecem nas barras em que estavam publicados. A remoção do trecho retrospectivo de um OB que deixou a seleção pode deixar o histórico visual fragmentado. É necessário definir a apresentação desejada para os OBs retirados da seleção e conferir o Replay antes de concluir a homologação sem repaint operacional.

## Revisão com VWAPs somente de OBs ativos

O usuário escolheu a remoção integral das curvas após invalidação. A [tarefa 31](31-vwap-ob-somente-ativos.md) eliminou os plots históricos de OB e usa somente objetos gráficos reconstruídos para os OBs ativos selecionados. SHA-256 `d598a302e5c7c69e954c1d1910f9524d343db5c0f44f6eb97664dae91eea1e98`, 127 cenários locais aprovados.

- [ ] Recompilar e reaplicar a nova revisão. Com `MostrarVWAPTodosOBSwing=True` e `DesenharVWAPOBDesdeOrigem=True`, verificar uma curva por OB Swing ativo selecionado, desde a origem ao candle atual, sem fragmentos antigos. Desabilitar a VWAP Swing, BOS e Sweep para isolar a conferência.
- [ ] No Replay, avançar até a invalidação de um OB swing e confirmar que todo o objeto gráfico correspondente desaparece na publicação do candle fechado, mantendo somente os OBs ainda ativos. Confirmar o mesmo conjunto após recarga.
- [ ] Verificar visualmente a atualização de curvas longas com os valores amostrados e a ausência de resíduos do renderizador. Registrar captura, versão do Profit, ativo, período, parâmetros e SHA-256 compilado.
