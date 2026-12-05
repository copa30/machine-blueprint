# Britador de mandíbulas: exemplo funcional

O mecanismo completo do britador que gerou o clipe e as imagens do post. Para rodar, gere um projeto do inkworks, aplique os ajustes e copie estes arquivos. Versão do inkworks: **1.1.0, commit `8769b7d4191088a94448294d7bd28ae84d34906c`**. Os números e as fórmulas estão no [MECANISMO.md](MECANISMO.md), tirados do código.

Conteúdo desta pasta:

- `crusher.js`: o mecanismo (`js/mechanisms/crusher.js` no projeto).
- `index.html`: página com `data-mechanism="crusher"` e `data-layout="sheet"`.
- `clips/crusher_sheet.py` e `clips/crusher_portrait.py`: planos de gravação do horizontal e do vertical (`tools/clips/` no projeto).
- `inkworks-ajustes.patch`: três ajustes ao kit (`css/sheet.css`, `js/sheet.js` e `tools/record.py`): textos da folha em português e as opções `--viewport`, `--dpr`, `--out-size` e `--browser` do `record.py` (o `record.py` do inkworks 1.1.0 original não tem essas opções).
- `inkworks-ambiente.patch` (novo na v3): ajustes para ambientes isolados em `tools/smoke.py`, `tools/shoot.py` e `tools/record.py`, mais o arquivo novo `tools/ambiente.py`: `INKWORKS_CHROMIUM` como `executable_path`, URLs `file://`, só o erro da fonte do Google ignorado quando offline e, no smoke, espera do fim da transição em vez de 1500 ms fixos. Aplique **depois** do `inkworks-ajustes.patch` (os dois mexem no `record.py`).
- `MECANISMO.md`: variável motora, fórmula do movimento, ângulos das fases, curso de 90 mm, chamadas de `part`, `ghost` e `stream` e os comandos de gravação.

## Como reproduzir (feito e conferido: o smoke passou nos dois layouts e três tamanhos)

Na pasta do inkworks instalado (a que contém `scripts/new_project.py`) e com `SKILL_DIR` apontando para esta skill:

```bash
python3 scripts/new_project.py ../britador --name britador --from starter --layout sheet
cd ../britador
patch -p1 < "$SKILL_DIR/britador/inkworks-ajustes.patch"
patch -p1 < "$SKILL_DIR/britador/inkworks-ambiente.patch"      # opcional fora de sandbox; obrigatório em ambiente isolado
cp "$SKILL_DIR/britador/crusher.js" js/mechanisms/crusher.js
cp "$SKILL_DIR/britador/index.html" index.html
cp "$SKILL_DIR/britador/clips/"*.py tools/clips/
rm -f js/mechanisms/britador.js          # sobra do starter
python3 serve.py 8741 &
python3 tools/smoke.py --url http://127.0.0.1:8741/            # webkit; com --browser chromium se faltar biblioteca
```

Ambiente isolado (sem rede, navegador fornecido pelo ambiente, sem acesso a 127.0.0.1): não precisa de servidor.

```bash
export INKWORKS_CHROMIUM=/caminho/do/chromium          # nunca baixe um navegador por fora do que o ambiente permite
python3 tools/smoke.py --url "file://$PWD/index.html"     # com INKWORKS_CHROMIUM definida, o navegador é o chromium
python3 tools/shoot.py out.png --url "file://$PWD/index.html" --w 1440 --h 900
# plano de clipe: valide antes com --frames-every 30 (a gravação por software pode levar ~30 min)
python3 tools/record.py /tmp/check --plan tools/clips/crusher_sheet.py --url "file://$PWD/index.html" --frames-every 30 --max-seconds 6
```

Não passe a flag `--hatch-validate-webgl-allowed-domains` ao Chromium do Muse: ele sai com erro 13. Flags extras, se precisar, vão em `INKWORKS_CHROMIUM_ARGS`.

Os `patch` só aplicam limpos sobre o inkworks 1.1.0 do commit acima, nesta ordem (ajustes, depois ambiente). Em outra versão, rejeitarão trechos: use os patches como guia e ajuste à mão.

Gravação (comandos exatos usados, da raiz do projeto, com o servidor no ar):

```bash
python3 tools/record.py britador-ciclo.mp4 --plan tools/clips/crusher_sheet.py --url "http://127.0.0.1:8741/" --browser webkit
python3 tools/record.py britador-vertical.mp4 --plan tools/clips/crusher_portrait.py --url "http://127.0.0.1:8741/?layout=figure" --viewport 900x1600 --out-size 1080x1920 --browser webkit
```

## Crédito e licença

O kit e o motor são do inkworks (MIT, Copyright (c) 2026 exploraX, autor Moh4696). Ao copiar qualquer parte do kit para outro repositório, mantenha o aviso de copyright e a licença MIT. Este exemplo não inclui o kit, só o que é específico do britador mais o patch.
