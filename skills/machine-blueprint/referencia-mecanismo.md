# Contrato do arquivo de mecanismo

Resumo do que um arquivo em `js/mechanisms/<nome>.js` precisa ter, tirado do `starter.js` e do `crusher.js` do inkworks 1.1.0 (commit `8769b7d4191088a94448294d7bd28ae84d34906c`). Se a sua versão do inkworks for outra, o `references/mechanism-api.md` dele manda. Todo o resto é comentado no próprio `starter.js`: copie esse arquivo, renomeie e troque geometria, cinemática e palavras.

## Esqueleto

```js
import { HUES, D2R, mod } from '../kit.js';          // kit.js também exporta clamp01, smooth

// 1. constantes e cinemática em forma fechada, tudo a partir de UM ângulo (graus)
const slideX = (a) => /* posição em função do ângulo */ 0;

export default {
  id: 'minha-maquina',
  meta: { pageTitle, fig, caption, title /* uma <em> fica vermelha */, lede, titleBlock: { title, dwg }, alt, layout: 'sheet' /* ou 'figure' */ },
  cycle: 360,                       // graus de driver por ciclo
  start: 20,                        // theta inicial
  phases: [ { name, nick, list, short, key, color: HUES.blue, text } /* ... */ ],
  bounds: (state) => [0, 90, 200],  // opcional: início de cada fase em graus; sem isso, fatias iguais
  instances: { count: 1, label, short, offset: [0] },   // >1 = cilindros/êmbolos com defasagem
  driver: { inputLabel, inputHint, input: 0.3, target: (x) => taxa, inputFormat: (x) => texto,
            inertia: 2, degPerSec: (taxa) => graus por segundo a 1x },
  speeds: [6, 2, 1], speed: 2,       // divisores de câmera lenta (botões)
  gauge: { max, red, minor, major, label, unit, value: (s) => s.rate, readout: (v) => texto },
  plot:  { label, x: (phi) => 0..1, y: (phi) => valor, yUnit, xTicks, yMin },
  chart: { label, note, markers: [] },
  layers: [ { key: 'casing', label: 'Estrutura', on: true } ],   // Rótulos e Órbita entram sozinhos
  view:  { target, dir, radius, minDist, maxDist, box: [[x0, y0, z0], [x1, y1, z1]] },
  build(kit, { state }) {
    const { THREE, part, ghost, M, xCyl, markLine, scene } = kit;
    /* monte o modelo UMA vez */
    function pose(theta, dt, state) { /* posicione cada peça a partir de theta; sem relógio de parede */ }
    return {
      root, pose,
      setLayer(key, on) { /* liga/desliga o que a camada controla */ },
      callouts: [ { n: 1, name: 'Peça', at: (v) => v.set(x, y, z) /* ponto do mundo que o balão toca */ } ],
      readouts: [ { label, value: ({ phi }) => texto ou { text, cls: 'on' | 'hot' } } ],
    };
  },
};
```

## Regras que o contrato impõe

- `pose(theta)` posiciona tudo só com `theta`. Pausar, avançar fase, arrastar o gráfico e gravar movem apenas esse ângulo; relógio de parede dentro do `pose()` quebra isso.
- `state.phi[i]` é o ângulo da unidade `i` (`mod(theta + offset, 360)`); use `phi` nas leituras e nas fases.
- Estado que acumula (enchimento, calor) só avança quando o ângulo avança; `.advance(fração)` do `kit.stream()` anda com o quanto `theta` andou.
- Assinaturas do kit usadas no britador: `part(geo, mat, { edges = 30, outline = true })`, `ghost(geo, threshold = 30)`, `stream(points, color, { count = 30, size = 6, parent = null })`.
- Cada callout tem número `n`, `name` e `at(v)` que escreve em `v` um ponto do mundo; o ponto precisa estar visível no enquadramento padrão.

## Quadrilátero articulado sem depender do quadro anterior

O britador resolve o mecanismo (excêntrico, biela, placa de articulação) como a interseção de dois círculos a cada quadro, e escolhe a solução pelo sinal de um produto vetorial fixado na montagem inicial. Assim o resultado não depende do quadro anterior e o arrasto do gráfico não vira o quadrilátero. Em resumo, no `crusher.js`: `intersect(px, py, r1, fx, fy, r2)` devolve as duas interseções, `sideOf(...)` dá o sinal e o código fica com a solução de mesmo sinal que a da montagem em `alpha = 0`. Veja o arquivo e o `britador/MECANISMO.md` para os números.

## Fases pela física

No britador, `bounds()` calcula as fronteiras da curva de folga na descarga, com `fallTo(p)` (primeiro grau em que a folga caiu a fração `p` do curso) e `riseTo(p)` (primeiro grau em que reabriu a fração `p` a partir do mínimo), e dá erro se saírem de ordem. Para outra máquina, escolha a grandeza que governa o ciclo (folga, pressão, curso do êmbolo) e derive as fronteiras dela do mesmo jeito.
