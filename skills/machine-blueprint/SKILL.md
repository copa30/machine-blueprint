---
name: machine-blueprint
description: "Produz uma prancha de engenharia 3D interativa e animada de uma máquina com ciclo mecânico (britador, bomba, turbina, motor, moinho, esteira, compressor, caixa de engrenagens), no estilo de folha de desenho do inkworks, com peças em three.js, balões numerados em português e um ciclo que pausa, avança fase e se arrasta num gráfico. Use quando pedirem prancha 3D, folha de engenharia animada, corte esquemático que se move, ou um clipe do ciclo. Não use para formas orgânicas ou anatomia (cérebro, órgãos, corpo)."
---

# Prancha de máquina

Receita em português do Brasil para um agente de código montar uma prancha 3D interativa de uma máquina de ciclo mecânico. Esta skill é uma camada de receita: o motor, o visual, o kit e as ferramentas são do [inkworks](https://github.com/Moh4696/inkworks-skill) (licença MIT, Copyright (c) 2026 exploraX, autor [Moh4696](https://github.com/Moh4696)). Instale e siga o inkworks. Não reimplemente o kit, não troque three.js por modelos prontos e não afirme autoria do motor.

Antes de escrever código, leia o `SKILL.md` do inkworks em `skills/inkworks/SKILL.md` no repositório instalado, e use `starter.js` como base. Esta receita não substitui esse arquivo; ela restringe o recorte, o idioma, a gravação e o limite de retrabalho a partir do que foi testado num britador de mandíbulas e, por contraste, num cérebro humano.

O exemplo preenchido, o checklist e as lições estão em [exemplo-britador.md](exemplo-britador.md).

## Quando usar e quando recusar

Use só quando a coisa a desenhar tiver um ciclo mecânico guiado por uma variável (ângulo de um eixo, curso de um pistão, volta de um rotor). Exemplos que combinam: britador, bomba, turbina, motor de quatro tempos, moinho, correia ou esteira transportadora, compressor, caixa de engrenagens.

Recuse, ou avise e pare, se o pedido for forma orgânica ou anatomia (cérebro, coração, órgãos, corpo). O inkworks oficial menciona um coração batendo como possibilidade; no teste feito com um cérebro humano o resultado saiu esquemático demais (blobs, cerebelo em pilha de discos, tronco com vão, pouca deformação e quase nenhum sulco), e o custo de uso foi alto. Esta receita não cobre esse caso.

## Pré-requisito

O inkworks precisa estar instalado no ambiente do agente. Instalação oficial, conforme o README do repositório:

```bash
npx skills add Moh4696/inkworks-skill
```

Há também instalação por plugin do Claude Code e do Codex, e um `install.sh` sem Node, descritos no [README](https://github.com/Moh4696/inkworks-skill). Depois de instalar, comece uma nova sessão do agente para a skill do inkworks ser carregada.

O kit precisa de navegador e Python 3 para o servidor estático. As ferramentas (`smoke.py`, `shoot.py`, `record.py`) pedem Playwright com WebKit e ffmpeg, como o próprio inkworks documenta.

## Fluxo de trabalho

1. **Trave a máquina antes do código.** Preencha o modelo de [exemplo-britador.md](exemplo-britador.md): o que é, para quem é, a variável motora única, as partes, as fases do ciclo (nome, apelido e o que se move), os textos dos callouts em pt-BR, o que o leitor controla, e o layout inicial. Se um texto técnico (função de uma peça, sigla, valor) não tiver fonte, escreva isso de forma provisória e avise que precisa de conferência. Não invente número de operação, folga ou rotação.

2. **Abra o projeto pelo inkworks.** Use `python3 scripts/new_project.py <pasta> --name <nome> --from starter` (ou `--from engine` / `--from pump` se a máquina for próxima de um desses exemplos). Para post e clipe, peça também `--layout figure`. Sirva com `python3 kit/serve.py <porta>`. Os dois layouts (`sheet` e `figure`) continuam disponíveis via `?layout=`.

3. **Cinemática primeiro, tudo em função de um único ângulo.** Posições, aberturas, pressões e o que mais se mover saem de `state.theta` (ou do equivalente no arquivo do mecanismo). Sem isso, pausar, avançar fase, arrastar o gráfico e gravar o clipe deixam de ser exatos. Estado que acumula (enchimento, calor) só avança quando o ângulo avança. Não anime no relógio de parede dentro do `pose()`.

4. **Exagere o curso de propósito, e diga isso no texto.** O movimento precisa aparecer no vídeo. No britador, o próprio texto da prancha avisa que o curso da mandíbula está desenhado maior do que numa máquina de usina, para o balanço aparecer. Repita essa honestidade em qualquer nova máquina.

5. **Peças no visual do inkworks.** Sólidos com `kit.part()`, carcaças em linha oculta com `kit.ghost()`, vidro para o que precisa mostrar o interior, fluxo com `kit.stream()` se couber. Cinzas claros, contorno a tinta, luz toon, sem sombra, sem mapa de ambiente, sem efeito de pós-processamento. Sem logotipo e sem marca. Mostre o interior: o que importa no ciclo não pode ficar escondido atrás de uma casca opaca.

6. **Palavras em pt-BR.** Título e chapéu curtos; duas ou três frases por fase dizendo o que se move e por quê; 8 a 14 callouts numerados, apontando para peças visíveis no enquadramento padrão; 3 a 5 leituras ao vivo. Evite travessão longo. Não use inglês na folha, salvo sigla técnica já corrente (e, nesse caso, explique na primeira aparição, como APF ou CSS no britador).

7. **Enquadre e teste.** Ajuste `view` até nada sair do quadro nos dois extremos do ciclo. Rode `kit/tools/smoke.py` e só siga se passar. Tire stills com `kit/tools/shoot.py` e olhe os frames, não apenas o estado inicial. Confira se pausar, avançar fase e arrastar o gráfico do ciclo funcionam.

8. **Clipe, se o usuário pediu entrega em vídeo.** Adapte um plano de `kit/tools/clips/`, valide com `--frames-every 30`, depois grave. Receita testada nos protótipos:

   - horizontal 1920x1080 (no britador o clipe principal saiu no layout `sheet`, cerca de 31 s);
   - vertical 1080x1920 (no britador saiu no layout `figure`, cerca de 23 s; a meta desta receita é 25 a 30 s, então ajuste o plano se ficar visivelmente mais curto);
   - 60 fps, relógio virtual do `record.py`;
   - cursor desenhado e eventos reais de mouse;
   - volta da câmera ao enquadramento inicial no fim;
   - silencioso, a menos que o usuário peça som.

   Veja os frames do clipe antes de entregar. Não publique, não envie e não abra repositório público sem o usuário pedir.

9. **No máximo uma rodada de ajuste visual.** Depois da primeira entrega, só mexa de novo se o usuário pedir, e numa única rodada. Não refaça do zero, não redesenhe a máquina inteira e não rode uma segunda campanha longa de gravação por conta própria. Cada protótipo novo pesa no uso; o teste do cérebro consumiu cerca de 10 pontos do uso semanal compartilhado.

## Regras que não ceder

- Um único ângulo conduz a página. Play, passo, arrasto e gravação só movem essa variável.
- As fronteiras das fases vêm da física da máquina, não de um recorte estético.
- Textos de função e valores operacionais precisam de fonte. Se não houver, declare a lacuna.
- Os dois layouts existem; mostre os dois ao usuário. Para post e embed, o inkworks recomenda `figure`. O clipe horizontal do britador, mesmo assim, foi gravado em `sheet`. Confirme o layout do clipe com o usuário.
- Credite o inkworks no README do projeto gerado, com o link do repositório e a licença MIT.

## O que não fazer

- Não construir formas orgânicas com esta receita.
- Não gastar uso em render de exploração além do fluxo acima.
- Não copiar o kit do inkworks para um novo repositório sem manter o aviso de copyright e a licença MIT.
- Não colocar marca, logotipo ou nome de empresa na prancha, salvo se o usuário pedir de forma explícita.
