---
name: machine-blueprint
description: "Produz uma prancha de engenharia 3D interativa e animada de uma máquina com ciclo mecânico (britador, bomba, turbina, motor, moinho, esteira, compressor, caixa de engrenagens), no estilo de folha de desenho do inkworks, com peças em three.js, balões numerados em português e um ciclo que pausa, avança fase e se arrasta num gráfico. Use quando pedirem prancha 3D, folha de engenharia animada, corte esquemático que se move, ou um clipe do ciclo. Não use para formas orgânicas ou anatomia (cérebro, órgãos, corpo)."
---

# Prancha de máquina

Receita em português do Brasil para um agente de código montar uma prancha 3D interativa de uma máquina de ciclo mecânico. Esta skill é uma camada de receita: o motor, o visual, o kit e as ferramentas são do [inkworks](https://github.com/Moh4696/inkworks-skill) (licença MIT, Copyright (c) 2026 exploraX, autor [Moh4696](https://github.com/Moh4696)). Não reimplemente o kit, não troque three.js por modelos prontos e não afirme autoria do motor.

Arquivos desta skill, todos ao lado deste `SKILL.md`:

- `scripts/preflight.sh`: confere o ambiente antes de começar e abre um navegador de verdade (passo 0).
- `referencia-mecanismo.md`: o contrato do arquivo de mecanismo (campos, `pose()`, fases, callouts) e como resolver um quadrilátero articulado sem depender do quadro anterior.
- `exemplo-britador.md`: modelo em branco para preencher, textos do britador, checklist e lições.
- `britador/`: o britador de mandíbulas completo e funcional (mecanismo, planos de clipe, dois patches do kit e o resumo técnico tirado do código). É o exemplo para copiar quando a máquina nova for parecida. Os patches são `inkworks-ajustes.patch` (textos em português e opções do `record.py`) e `inkworks-ambiente.patch` (ambientes isolados, veja a seção própria).

## Quando usar e quando recusar

Use só quando a coisa a desenhar tiver um ciclo mecânico guiado por uma variável (ângulo de um eixo, curso de um pistão, volta de um rotor). Exemplos que combinam: britador, bomba, turbina, motor de quatro tempos, moinho, correia ou esteira transportadora, compressor, caixa de engrenagens.

Recuse, ou avise e pare, se o pedido for forma orgânica ou anatomia (cérebro, coração, órgãos, corpo). O inkworks oficial menciona um coração batendo como possibilidade; no teste feito com um cérebro humano o resultado saiu esquemático demais (blobs, cerebelo em pilha de discos, tronco com vão, pouca deformação e quase nenhum sulco), e o custo de uso foi alto. Esta receita não cobre esse caso.

## Passo 0: pré-voo (obrigatório)

Antes de qualquer código, rode `bash scripts/preflight.sh` (o caminho é relativo à pasta desta skill; acrescente `--webkit` se for gravar com WebKit). Ele confere Python 3, ffmpeg, Playwright e a skill inkworks e **abre de verdade um navegador** (Chromium; WebKit com `--webkit`), com uma página e um contexto WebGL. Só imprime `PRÉ-VOO OK` se o navegador abriu: importar o playwright não prova isso, e num ambiente isolado o import passa e o navegador não abre. Aceita três variáveis: `INKWORKS_CHROMIUM` (caminho de um Chromium do próprio ambiente, testado com `executable_path`), `INKWORKS_CHROMIUM_ARGS` (flags extras) e `INKWORKS_PYTHON` (interpretador com o playwright). Se falhar, mostre ao usuário a lista exata, diga como resolver (`python3 -m playwright install chromium`, ou um Chromium do ambiente via `INKWORKS_CHROMIUM`, veja a seção Ambiente isolado) e pare até ele resolver. Não tente adivinhar a API do inkworks sem ele instalado.

Instalação do inkworks (conforme o README dele): `npx skills add Moh4696/inkworks-skill`; há também plugin do Claude Code e do Codex e um `install.sh` sem Node. Depois de instalar, comece uma nova sessão do agente para a skill ser carregada. Esta receita foi escrita e testada contra o **inkworks 1.1.0, commit `8769b7d4191088a94448294d7bd28ae84d34906c`**. Se a versão instalada for outra, leia o `SKILL.md` e `references/mechanism-api.md` do inkworks instalado e avise o usuário que o britador de `britador/` e os patches podem precisar de ajuste.

Se o WebKit não abrir no ambiente (falta de bibliotecas do sistema, comum em Linux), use `--browser chromium` em `smoke.py`, `shoot.py` e `record.py`. Verificado com o britador: smoke e shoot completos, e gravações curtas (poucos segundos) com `record.py --browser chromium`, por servidor e por `file://`. Segundo o relato do teste no Muse, o clipe do moinho (26 s) foi gravado com o Chromium do ambiente. A gravação completa dos clipes do britador pelo Chromium não foi refeita aqui.

## Fluxo de trabalho

1. **Trave a máquina antes do código.** Preencha o modelo de [exemplo-britador.md](exemplo-britador.md): o que é, para quem é, a variável motora única, as partes, as fases do ciclo (nome, apelido e o que se move), os textos dos callouts em pt-BR, o que o leitor controla, **o layout** (`sheet` ou `figure`) **e o formato do clipe** (horizontal, vertical ou os dois). Layout e formato são campos obrigatórios: se o usuário não disse, pergunte antes de seguir. Se um texto técnico (função de uma peça, sigla, valor) não tiver fonte, escreva isso de forma provisória e avise que precisa de conferência. Não invente número de operação, folga ou rotação.

2. **Abra o projeto pelo inkworks.** Use `python3 scripts/new_project.py <pasta> --name <nome> --from starter` (ou `--from engine` / `--from pump` se a máquina for próxima de um desses exemplos), com `--layout figure` ou `--layout sheet` conforme o passo 1. Sirva com `python3 kit/serve.py <porta>` (ou o `serve.py` do projeto). Os dois layouts continuam disponíveis via `?layout=`. Para uma máquina parecida com o britador (quadrilátero articulado, câmara, fluxo de material), siga o `britador/LEIA-ME.md` e use o `crusher.js` como ponto de partida em vez de `starter`. **Se nenhum exemplo for parecido** (o `engine` é êmbolo e válvula, o `pump` é êmbolo e válvula de retenção, o britador é quadrilátero articulado), comece com `--from starter` e use o `engine.js` só como referência de como se organiza a rotação (ângulo único, fases, instâncias com defasagem); não copie lógica de êmbolo para uma máquina que não tem êmbolo.

3. **Cinemática primeiro, tudo em função de um único ângulo.** Posições, aberturas, pressões e o que mais se mover saem de `state.theta` (ou do equivalente no arquivo do mecanismo). Sem isso, pausar, avançar fase, arrastar o gráfico e gravar o clipe deixam de ser exatos. Estado que acumula (enchimento, calor) só avança quando o ângulo avança. Não anime no relógio de parede dentro do `pose()`. O contrato do arquivo está em [referencia-mecanismo.md](referencia-mecanismo.md).

4. **Fases a partir da física, não de fatias iguais.** Se a máquina tiver uma curva natural (folga, pressão, curso), derive as fronteiras dela com `bounds()`. No britador, as fases começam em 0°, 37°, 85° e 261°, calculadas da curva de abertura na descarga.

5. **Exagere o curso de propósito, e diga isso no texto.** O movimento precisa aparecer no vídeo. No britador, o raio do excêntrico `E = 0.12` dá um curso de 90 mm sobre uma abertura fechada de 120 mm, e o próprio texto da prancha avisa que o curso está desenhado maior do que numa máquina de usina. Repita essa honestidade em qualquer nova máquina.

6. **Peças no visual do inkworks.** Sólidos com `kit.part()`, carcaças em linha oculta com `kit.ghost()`, vidro para o que precisa mostrar o interior, fluxo com `kit.stream()` se couber. Cinzas claros, contorno a tinta, luz toon, sem sombra, sem mapa de ambiente, sem efeito de pós-processamento. Sem logotipo e sem marca. Mostre o interior: o que importa no ciclo não pode ficar escondido atrás de uma casca opaca.

7. **Palavras em pt-BR.** Título e chapéu curtos; duas ou três frases por fase dizendo o que se move e por quê; 8 a 14 callouts numerados, apontando para peças visíveis no enquadramento padrão; no máximo 4 leituras ao vivo e um lede curto (veja o passo 8). Evite travessão longo. Não use inglês na folha, salvo sigla técnica já corrente (e, nesse caso, explique na primeira aparição, como APF ou CSS no britador). Os textos em pt-BR da moldura da folha (`sheet.js`, `sheet.css`) e as opções extras do `record.py` estão em `britador/inkworks-ajustes.patch`, aplicável com `patch -p1` na raiz do projeto (veja o `britador/LEIA-ME.md`). Para ambiente isolado, aplique depois o `britador/inkworks-ambiente.patch`.

8. **Enquadre e teste.** Ajuste `view` até nada sair do quadro nos dois extremos do ciclo. Rode `tools/smoke.py` e só siga se passar. Tire stills com `tools/shoot.py` e olhe os frames, não apenas o estado inicial. Confira se pausar, avançar fase e arrastar o gráfico do ciclo funcionam.

   **Limite do painel da folha.** O painel de fase do layout `sheet` tem altura limitada e rola. Use no máximo 4 leituras ao vivo e um lede curto (o do britador tem 229 caracteres; não passe muito disso). O CSS do kit esconde o lede e a 5ª leitura quando a janela tem 740 px de altura ou menos e mais de 960 px de largura (por exemplo 1280x720), e em 1440x900 a 5ª leitura pode ficar cortada quando o texto da fase é longo: no próprio britador, num still de 1440x900 na fase Britagem, a leitura Mandíbula (a 5ª) ficou fora do painel. Confira nos stills de 1440x900 e de 1280x720, em fases de texto longo, que todas as leituras aparecem.

9. **Clipe, se o usuário pediu entrega em vídeo.** Adapte um plano de `tools/clips/` (os do britador estão em `britador/clips/`), valide com `--frames-every 30`, depois grave. Receita usada no britador:

   - horizontal 1920x1080, layout `sheet`, cerca de 31 s (30,75 s medidos);
   - vertical 1080x1920, layout `figure`, `--viewport 900x1600 --out-size 1080x1920`, 23,27 s medidos. A meta é 25 a 30 s. Para alongar sem refazer o plano: aumente as pausas (`wait`) em cada fase em 0,5 a 1 s, desacelere o arrasto do gráfico (duração do `drag` maior) e deixe o fim com a câmera parada um pouco mais antes da volta ao enquadramento inicial. Mude uma coisa de cada vez e valide de novo com `--frames-every 30`;
   - 60 fps, relógio virtual do `record.py`;
   - cursor desenhado e eventos reais de mouse;
   - volta da câmera ao enquadramento inicial no fim;
   - silencioso, a menos que o usuário peça som.

   **Gancho nos 2 a 3 primeiros segundos (clipe para rede social).** Abra com a máquina girando ou com uma órbita lenta da câmera, e deixe qualquer clique de fase para depois. Os botões de fase e a lista de fases chamam `jumpTo`, que faz o mecanismo saltar para outra fase; no primeiro segundo isso parece defeito para quem não vê o cursor. Comece pelo visual e só então mostre a interação (cliques, slider, gráfico). O plano do britador (`britador/clips/crusher_sheet.py`) espera 2,4 s com a máquina girando antes do primeiro clique de fase. Detalhe do kit: `jumpTo` pausa a página (`setPlaying(false)`), então depois de um clique de fase um único clique em play retoma; um segundo clique pausa de novo (foi um defeito real do plano v1 do moinho).

   Veja os frames do clipe antes de entregar. Não publique, não envie e não abra repositório público sem o usuário pedir.

   **Se a gravação falhar** (WebKit sem bibliotecas, `record.py` com erro): gere stills com `shoot.py` e monte o vídeo a partir dos frames com ffmpeg; se nem isso der, entregue só a prancha interativa e os PNGs e diga ao usuário que o clipe precisa ser gravado em um ambiente com o inkworks completo. Nunca entregue uma gravação de tela comum como se fosse o clipe do `record.py`.

10. **No máximo uma rodada de ajuste visual.** Depois da primeira entrega, só mexa de novo se o usuário pedir, e numa única rodada. Não refaça do zero, não redesenhe a máquina inteira e não rode uma segunda campanha longa de gravação por conta própria. Cada protótipo novo consome o limite de uso do usuário.

## Ambiente isolado (sandbox, sem rede, sem download de navegador)

Vale para chats de agente com sandbox (o caso do Muse no chat da Meta, testado em 04/12/2026: sem rede, `playwright install` negado com 403 `policy_denied` e um Chromium próprio do ambiente em `/opt/hatch/bin/hatch-chromium-sandbox`), para CI fechado e parecidos.

1. **Nunca contorne o bloqueio de download.** Não baixe o navegador por outro caminho, nem troque de rede ou de proxy. Use o navegador que o ambiente já oferece: `export INKWORKS_CHROMIUM=/caminho/do/chromium` e rode o pré-voo de novo.
2. **Aplique `britador/inkworks-ambiente.patch`** no projeto, depois do `inkworks-ajustes.patch` (comandos no `britador/LEIA-ME.md`). Ele muda `smoke.py`, `shoot.py` e `record.py` para: (a) ler `INKWORKS_CHROMIUM` como `executable_path` (com ela definida, o navegador é sempre o chromium); (b) aceitar URL `file://` com `--allow-file-access-from-files`; (c) ignorar só o erro de carga da fonte do Google quando offline; (d) no `smoke.py`, esperar o fim da transição de fase e a mudança de estado em vez de 1500 ms fixos, porque a renderização por software é lenta. As opções `--viewport`, `--dpr`, `--out-size` e `--browser` do `record.py` vêm do `inkworks-ajustes.patch` (o `record.py` do inkworks 1.1.0 original não as tem).
3. **Se o Chromium do ambiente não alcança `127.0.0.1`** (o do Muse não alcançou), abra a página por `file:///caminho/absoluto/do/projeto/index.html`, no smoke, no shoot e no record.
4. **NÃO passe a flag `--hatch-validate-webgl-allowed-domains`.** No Chromium do Muse ela faz o navegador sair com erro 13.
5. Sem rede a fonte do Google não carrega e o texto cai numa fonte de reserva. É esperado; o patch só ignora esse erro, qualquer outro continua contando.
6. **Gravar com SwiftShader (renderização por software) é lento.** O clipe do moinho, de 26 s, levou cerca de 33 minutos no Muse (relato do teste); num teste curto aqui, com o Chromium e SwiftShader, 90 quadros verticais levaram cerca de 30 s no total, contando a abertura do navegador. Meça o seu antes de prometer prazo. Valide o plano com `record.py ... --frames-every 30` (só PNGs) e olhe os frames antes de gravar o MP4, e rode a gravação em segundo plano acompanhando o log.
7. Se a gravação não sair, vale o plano B do passo 9 (stills com `shoot.py` e ffmpeg). Nunca grave a tela.

## Processo contínuo ou fases sobrepostas (moinho, esteira, bomba)

Quando várias coisas acontecem ao mesmo tempo, ou o material entra e sai sem parar, não invente fatias fixas de ciclo:

1. **Escolha um elemento de referência** (uma bola do moinho, um bloco na esteira, um volume de fluido na bomba) e derive as fases da trajetória dele, com as fronteiras calculadas pela física em `bounds()`, como no britador.
2. **Declare na prancha, numa frase,** que a sequência é didática e que há uma única referência (no moinho real são centenas de bolas e as fases se sobrepõem).
3. **Fluxo contínuo** (descarga, alimentação, vazão) é `kit.stream()` ligado por camada, não uma fase.
4. **Mostre a grandeza real, não a entrada do controle.** Se o slider define a rotação, a folha mostra a rotação e a fração calculada a partir dela, não o número do slider.
5. Declare qualquer exagero (tamanho e número de bolas, comprimento do tambor).

Exemplo resumido, o moinho de bolas do teste no Muse (04/12/2026; valores provisórios, não conferidos em fonte técnica, e o moinho em si não está neste repositório). Fases: elevação até o desprendimento, voo parabólico até o impacto e rolamento no fundo. A bola se solta quando cos β = ω²ρ/g, com β medido a partir da vertical, para cima, e ρ o raio do caminho do **centro da bola** (raio interno do tambor menos o raio da bola). A fórmula de livro Nc = 42,3/√D (D em metros, Nc em rpm) usa o raio interno, então dá um valor um pouco diferente: são dois raios, não duas fórmulas brigando. A folha deve mostrar a fração real f = rpm / Nc, não o valor do slider. No teste, com ρ = 0,80 m (bola desenhada 2,5 vezes maior que a real), Nc ficou em 33,4 rpm e, a 22,7 rpm, f = 0,68 e o desprendimento em 117,4° contados a partir do fundo (cálculo conferido).

## Regras que não ceder

- Um único ângulo conduz a página. Play, passo, arrasto e gravação só movem essa variável.
- As fronteiras das fases vêm da física da máquina, não de um recorte estético.
- Textos de função e valores operacionais precisam de fonte. Se não houver, declare a lacuna.
- Os dois layouts existem; mostre os dois ao usuário. Para post e embed, o inkworks recomenda `figure`. O clipe horizontal do britador, mesmo assim, foi gravado em `sheet`. O layout e o formato do clipe são definidos no passo 1.
- Credite o inkworks no README do projeto gerado, com o link do repositório e a licença MIT, e mantenha o aviso de copyright em qualquer cópia do kit.

## O que não fazer

- Não construir formas orgânicas com esta receita.
- Não gastar uso em render de exploração além do fluxo acima.
- Não copiar o kit do inkworks para um novo repositório sem manter o aviso de copyright e a licença MIT.
- Não colocar marca, logotipo ou nome de empresa na prancha, salvo se o usuário pedir de forma explícita.
- Não contornar bloqueio de download de navegador nem passar `--hatch-validate-webgl-allowed-domains`.
- Não abrir um clipe de rede social com clique de fase.
