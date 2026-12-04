# Exemplo parametrizado: britador de mandíbulas

Use este arquivo de dois jeitos. Primeiro, copie o modelo em branco e preencha para a máquina nova. Depois, consulte o britador já feito para ver o nível de detalhe que a prancha precisa ter.

Os textos do britador abaixo foram transcritos das folhas e dos clipes prontos (artefatos do agente `bc-78b705e3-d511-5eb0-86de-07f0e508286d`: `britador-folha.png`, `britador-detalhe.png`, `britador-baloes.png`, `britador-ciclo.mp4` e `britador-vertical.mp4`). Não é o prompt original de 02/12/2026 colado na íntegra: essa mensagem não pôde ser relida a partir desta sessão. Também não houve acesso ao arquivo JavaScript do mecanismo, só aos artefatos visuais. Trate números de folga, ângulo e rotação como valores daquele modelo, não como dados de uma usina real, e peça conferência numa fonte técnica antes de usar em treinamento ou publicação.

## Modelo em branco

Preencha isto antes de gerar o projeto:

```
Máquina:
Público (quem vai ler a prancha):
Variável motora (um único ângulo ou curso):
Unidades repetidas (se houver, e o defasamento):
Layout inicial do projeto (figure ou sheet):
O que o leitor controla (slider, avançar fase, órbita, ligar/desligar partes):

Partes numeradas (8 a 14, nome curto em pt-BR):
  1.
  2.
  ...

Fases de um ciclo (nome, apelido de uma palavra, duas ou três frases: o que se move e por quê):
  01
  02
  03
  04

Título da prancha:
Chapéu / subtítulo:
Texto de abertura (o que a máquina faz, e se o curso foi exagerado):
Leituras ao vivo (3 a 5):
Gráfico do ciclo (o que o eixo X e o traço significam):
Aviso de simplificação (curso, escala, valores arredondados):
Fonte dos textos técnicos (o que já foi conferido e o que falta conferir):
Clipe pedido (horizontal 1920x1080, vertical 1080x1920, duração alvo 25-30 s, cursor, volta de câmera, mudo):
Limite de retrabalho: no máximo uma rodada de ajuste visual.
```

## Britador de mandíbulas (exemplo preenchido)

```
Máquina: britador de mandíbulas (britador primário)
Público: quem quer entender o ciclo numa prancha de treinamento ou num post
Variável motora: ângulo do eixo excêntrico (uma oscilação da mandíbula móvel por volta)
Unidades repetidas: uma câmara, um eixo, volante(s)
Layout inicial: os dois; stills e clipe horizontal saíram em sheet; o clipe vertical saiu em figure
O que o leitor controla: play/pause, avançar fase, arrastar o gráfico do ciclo, slider de rotações, câmera lenta (1/30, 1/10, 1/3), órbita, e os interruptores Estrutura, Minério e Balões

Partes numeradas:
  1. Estrutura
  2. Mandíbula fixa
  3. Mandíbula móvel
  4. Eixo excêntrico
  5. Volante
  6. Placa de articulação
  7. Tirante e mola
  8. Boca de alimentação
  9. Abertura fechada
  10. Calços da APF

Título da prancha: Como um britador de mandíbulas quebra a rocha
Chapéu: FIG. 01  Britador de mandíbulas · eixo excêntrico · uma placa de articulação
Bloco de título (layout sheet): Britador de mandíbulas; desenho BRM-01-001; escala NTS; folha 1 / 1

Texto de abertura:
  O britador primário pega a rocha e a quebra até ela passar pela
  abertura fechada. Um eixo excêntrico balança a mandíbula móvel uma
  vez por volta. O curso está desenhado maior do que numa máquina de
  usina, para o balanço aparecer.

Fases (nome, apelido, texto):

  01 Alimentação  "enche"
  A mandíbula está aberta e a câmara em V tem espaço. Os blocos caem
  pela boca e o que já estava dentro desce um degrau. A mordida, o
  ângulo entre as duas faces, ainda não prende a pedra.

  02 Compressão  "aperta"
  O excêntrico continua a volta e a mandíbula móvel fecha. A placa de
  articulação empurra a base da mandíbula, e os blocos maiores que a
  folga ficam presos entre os revestimentos. A força sobe, mas a rocha
  ainda não partiu.

  03 Britagem  "quebra"
  A abertura fica perto da regulagem fechada por um longo trecho da
  volta, e a tensão passa a resistência da rocha. Os blocos racham e
  ficam do tamanho da folga daquela zona. Os volantes devolvem agora
  a energia que guardaram no resto do giro.

  04 Descarga  "solta"
  A mandíbula abre. O que ficou menor que a abertura fechada (a APF,
  ou CSS) cai pela saída, e o que ainda está grande desce uma zona.
  A mola do tirante puxa a mandíbula de volta: a placa de articulação
  só trabalha comprimida.

Cores das fases no britador: Enche (azul), Aperta (ocre), Quebra (vermelho), Solta (cinza).
No gráfico do ciclo os nomes curtos são ALIM, COMP, BRITA e DESC.
Texto sob o gráfico: Arraste para percorrer uma volta. O traço marca a
abertura fechada, quando a folga na descarga é mínima.

Leituras ao vivo: Eixo (°), Descarga (mm), Boca (mm), Mordida (°), Mandíbula (fechando / abrindo).
Gráfico auxiliar: Abertura na descarga × ângulo do eixo.
Gauge: rotações do eixo, em rpm. Na folha pronta havia o texto
"Giro do eixo excêntrico. Um britador deste porte fica perto de 200 rpm."
Esse valor não foi checado aqui contra um manual de equipamento; conferir
antes de tratar como dado de usina.

Aviso de simplificação: o curso da mandíbula é maior do que o de uma
máquina real, de propósito, para o movimento aparecer no vídeo.
Fonte dos textos: transcrição da própria prancha. Funções, siglas
(APF / CSS) e rotações típicas devem ser conferidas numa fonte técnica
antes de publicar ou usar em treinamento.
```

Ângulos exatos de troca de fase e a fórmula da abertura não estão neste arquivo, porque o código do mecanismo não estava no store visível (só os artefatos). Se for reproduzir o britador à risca, leia o arquivo do mecanismo no projeto original.

## Checklist de verificação

Marque tudo isto antes de entregar:

- [ ] A máquina tem ciclo mecânico e um único ângulo conduz toda a cena.
- [ ] O projeto nasceu do kit inkworks (`new_project.py` + `starter.js` ou exemplo próximo), não de um visual inventado.
- [ ] Layout `sheet` e `figure` abrem (`?layout=`).
- [ ] Pausar, avançar fase e arrastar o gráfico do ciclo funcionam e batem com o mesmo ângulo.
- [ ] Callouts numerados em pt-BR, 8 a 14, sem sobreposição feia no enquadramento padrão.
- [ ] O interior do ciclo está visível (carcaça em linha oculta ou vidro, não casca opaca).
- [ ] O curso ou o movimento foi exagerado o bastante para se ler no vídeo, e o texto da prancha diz isso.
- [ ] Não há logotipo, marca ou nome de empresa, salvo pedido explícito.
- [ ] `smoke.py` passou.
- [ ] Stills e frames dos dois extremos do ciclo foram olhados (não só o frame inicial).
- [ ] Se houve clipe: 1920x1080 e 1080x1920, cerca de 25 a 30 s, cursor desenhado, volta de câmera no fim, silencioso se ninguém pediu som.
- [ ] Textos de função e valores foram conferidos numa fonte, ou a entrega declara o que ainda falta conferir.
- [ ] O README do projeto gerado credita o inkworks (MIT, exploraX / Moh4696, link do repositório).
- [ ] No máximo uma rodada de ajuste visual depois da primeira entrega, e só se o usuário pediu.

## Lições e custos

O que funcionou no britador:

- Máquina de ciclo mecânico, com eixo, mandíbula, placa e pedra, no visual de prancha do inkworks.
- Um ângulo só (o do eixo excêntrico) fez pausa, avanço de fase e arrasto do gráfico funcionarem.
- Legendas numeradas em pt-BR, layout `figure` para o vertical e `sheet` para a folha e o clipe horizontal.
- Curso exagerado, declarado no texto, para o balanço aparecer.
- Ferramentas do próprio kit: `smoke.py`, `shoot.py` e `record.py`.

O que falhou no cérebro (pasta e artefatos `cerebro-*` no mesmo store; não alterar esses arquivos):

- Forma orgânica não se traduz bem em primitivas do kit. A folha parece um conjunto de blobs: hemisférios lisos, cerebelo como pilha de discos, tronco pendurado com um vão, quase nenhum sulco.
- O custo foi alto para um resultado fraco: o uso semanal medido naquele teste foi de 25,5% para 35,7%, cerca de 10 pontos. Esse limite é compartilhado com outros apps, então o número pode incluir outro uso no período, mas quase tudo foi o cérebro.
- Conclusão prática: não gastar outra leva de uso tentando anatomia neste motor. Reservar o esforço para a próxima máquina de ciclo, e limitar retrabalho a uma rodada.

Como não estourar o consumo:

- Uma máquina nova por vez, com o modelo deste arquivo já preenchido, para o agente não ficar explorando no escuro.
- Não pedir "refazer do zero" depois da primeira entrega.
- Reaproveitar o projeto do britador como base de estrutura (mesmo kit, mesmo fluxo de gravação), trocando geometria e textos, em vez de reinstalar e redescobrir o inkworks a cada máquina.
- Não rodar render nem gravação só para "ver como fica" quando a tarefa for só escrever ou revisar texto.

O inkworks permanece o motor. Esta receita só documenta o recorte que deu certo e o que deve ser evitado.
