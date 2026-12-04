# Britador de mandíbulas: o que o código faz

Fonte: `js/mechanisms/crusher.js`, contra o kit Inkworks 1.1.0. Números abaixo foram recalculados com as mesmas funções do arquivo (não são arredondamentos de memória).

## Variável motora

`state.theta`, em graus, sem limite. Um ciclo é 360°. A página guarda o ângulo da unidade em `state.phi[0] = mod(theta, 360)` (`instances.offset` é `[0]`).

Enquanto toca:

```text
rpm  tende a  140 + 140 * input     (input 0..1, inércia 1.7)
theta += (rpm / 60 * 360) / slow * dt
```

`slow` é 6, 2 ou 1 (botões `1/6`, `1/2`, `1x`). O padrão é 2. Tudo na pose usa `phi`, não o relógio.

## Movimento da mandíbula

O eixo excêntrico não usa `phi` cru. O zero de `phi` é a boca de descarga no máximo. O ângulo do eixo é

```text
alpha = mod(phi + 80, 360)
```

`80` é `ALPHA_OPEN`: o grau inteiro em que a folga na descarga é máxima.

O pino do excêntrico, em unidades de cena:

```text
E = 0.12
P = (E * cos(alpha),  2.15 + E * sin(alpha))
```

O pino da placa de articulação, `T`, é a interseção de dois círculos:

- centro `P`, raio `LJ = 1.672991` (distância, em alpha 0, de `P0 = (0.12, 2.15)` ao pino de projeto `(0.02, 0.48)`)
- centro `F = (-0.55, 0.08)`, raio `LT = 0.696348`

Das duas interseções, fica a que tem o mesmo sinal de `(F - P) × (T - P)` que a montagem em alpha 0. Essa escolha não depende do quadro anterior, então o scrub não vira o quadrilátero.

```text
ang = atan2(Ty - Py, Tx - Px)
mandíbula.position = P
mandíbula.rotation.z = ang - ANG0
ANG0 = -93.4268°
```

A face de britagem é o segmento de referência `FT–FB` (inclinação 15° da vertical em alpha 0), girado pelo mesmo `ang - ANG0` em torno de `P`. A mandíbula fixa é a reta

```text
x(y) = 1.0607 + tan(1.6°) * (y - YD)
YD = 0.6271
```

A folga desenhada na descarga é `x(YD) - x_da_face(YD)`. O mínimo desse valor é `0.15` e a escala o lê como 120 mm (`MM = 120 / 0.15 = 800`). O máximo é `0.262513` (210 mm). O curso na descarga é `0.112513` unidades de cena, **90 mm**.

O mínimo cai em `phi = 157°` (`alpha = 237°`).

## Fases

Não são fatias iguais. `bounds()` devolve graus inteiros da curva da folga:

| Início | Fase | Regra no código |
| --- | --- | --- |
| 0° | Alimentação | folga máxima (210 mm) |
| 37° | Compressão | a folga já caiu 20% do curso (`fallTo(0.20)`, 191 mm) |
| 85° | Britagem | a folga já caiu 72% do curso (`fallTo(0.72)`, 145 mm) |
| 261° | Descarga | a folga reabriu 18% do curso a partir do mínimo (`riseTo(0.18)`, 136 mm) |
| 360° | volta à alimentação | |

## Exagero do curso

Não há um fator do tipo "2×" no arquivo. O que está escrito é o raio do excêntrico `E = 0.12`, com o comentário de que o curso foi desenhado maior do que numa máquina de usina para o balanço aparecer. O efeito medido por essa constante é o curso de **90 mm** na descarga, sobre uma abertura fechada de **120 mm** (a folga vai de 120 mm a 210 mm).

## `part`, `ghost`, `stream`

Assinaturas em `js/kit.js`:

```text
part(geo, mat, { edges = 30, outline = true } = {})
ghost(geo, threshold = 30)
stream(points, color, { count = 30, size = 6, parent = null } = {})
```

`part` devolve um grupo: malha toon, arestas de tinta (`EdgesGeometry`, limiar `edges`) e o contorno de silhueta. `ghost` é o preenchimento quase invisível mais arestas tracejadas. `stream` é uma nuvem de pontos ao longo de uma Catmull-Rom; `.advance(fração)` anda com o quanto `theta` andou, não com o tempo de parede.

No britador:

- `part(geo, mat)` na estrutura, volantes, mandíbulas, placa, calços e blocos.
- `part(geo, mat, { outline: false })` nos parafusos, em parte dos calços e no tirante.
- `part(geo, mat, { edges: false })` na mola (`kit.springGeometry(0.055, 8, 0.011)`).
- `part(geo, mat, { edges: 46 })` nos fragmentos.
- `ghost(extrude(cheekShape(), 0.07))` só na lateral próxima (o corte). O limiar fica no padrão, 30°.
- `stream(pontos, HUES.blue, { parent, count: 26, size: 5 })` na alimentação.
- `stream(pontos, HUES.grey, { parent, count: 34, size: 4.5 })` na descarga.

## Gravação

`tools/record.py` força 60 fps (`FPS = 60`) com relógio virtual e cursor desenhado. Os dois comandos que geraram os arquivos entregues, a partir da raiz do projeto, com `python3 serve.py 8741` no ar:

Horizontal, layout folha (o `index.html` tem `data-layout="sheet"`; a URL não troca o layout). Viewport padrão 1600×900 a 1.2×, saída 1920×1080. Duração medida: 30,75 s, 1845 quadros, H.264.

```bash
python3 tools/record.py britador-ciclo.mp4 \
  --plan tools/clips/crusher_sheet.py \
  --url "http://127.0.0.1:8741/" \
  --browser webkit
```

Vertical, layout figura. Saída 1080×1920. Duração medida: 23,27 s, 60 fps, H.264.

```bash
python3 tools/record.py britador-vertical.mp4 \
  --plan tools/clips/crusher_portrait.py \
  --url "http://127.0.0.1:8741/?layout=figure" \
  --viewport 900x1600 \
  --out-size 1080x1920 \
  --browser webkit
```

Os planos são `tools/clips/crusher_sheet.py` e `tools/clips/crusher_portrait.py`.

## Commit do Inkworks

O kit foi copiado de um clone raso de `https://github.com/Moh4696/inkworks-skill`, branch `main`:

- commit `8769b7d4191088a94448294d7bd28ae84d34906c`
- assunto: "Rename to Inkworks (1.1.0)", 2026-11-25
- versão no `CHANGELOG`: **1.1.0**

`js/kit.js` e `js/main.js` são idênticos a esse commit. Três arquivos do kit não são: `js/sheet.js` e `css/sheet.css` (textos da folha em português e, no layout figura, um subtítulo opcional que o britador não usa) e `tools/record.py` (ganhou `--viewport`, `--dpr`, `--out-size` e `--browser`; o padrão continua 1600×900, escala 1.2, saída 1920×1080, 60 fps). three.js vendido: r169, MIT, em `vendor/three/`.
