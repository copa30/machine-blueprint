# Britador de mandíbulas: exemplo funcional

O mecanismo completo do britador que gerou o clipe e as imagens do post. Para rodar, gere um projeto do inkworks, aplique os ajustes e copie estes arquivos. Versão do inkworks: **1.1.0, commit `8769b7d4191088a94448294d7bd28ae84d34906c`**. Os números e as fórmulas estão no [MECANISMO.md](MECANISMO.md), tirados do código.

Conteúdo desta pasta:

- `crusher.js`: o mecanismo (`js/mechanisms/crusher.js` no projeto).
- `index.html`: página com `data-mechanism="crusher"` e `data-layout="sheet"`.
- `clips/crusher_sheet.py` e `clips/crusher_portrait.py`: planos de gravação do horizontal e do vertical (`tools/clips/` no projeto).
- `inkworks-ajustes.patch`: três ajustes ao kit (`css/sheet.css`, `js/sheet.js` e `tools/record.py`): textos da folha em português e as opções `--viewport`, `--dpr`, `--out-size` e `--browser` do `record.py`.
- `MECANISMO.md`: variável motora, fórmula do movimento, ângulos das fases, curso de 90 mm, chamadas de `part`, `ghost` e `stream` e os comandos de gravação.

## Como reproduzir (feito e conferido: o smoke passou nos dois layouts e três tamanhos)

Na pasta do inkworks instalado (a que contém `scripts/new_project.py`) e com `SKILL_DIR` apontando para esta skill:

```bash
python3 scripts/new_project.py ../britador --name britador --from starter --layout sheet
cd ../britador
patch -p1 < "$SKILL_DIR/britador/inkworks-ajustes.patch"
cp "$SKILL_DIR/britador/crusher.js" js/mechanisms/crusher.js
cp "$SKILL_DIR/britador/index.html" index.html
cp "$SKILL_DIR/britador/clips/"*.py tools/clips/
rm -f js/mechanisms/britador.js          # sobra do starter
python3 serve.py 8741 &
python3 tools/smoke.py --url http://127.0.0.1:8741/            # webkit; com --browser chromium se faltar biblioteca
```

O `patch` só aplica limpo sobre o inkworks 1.1.0 do commit acima. Em outra versão, rejeitará trechos: use o patch como guia e ajuste à mão.

Gravação (comandos exatos usados, da raiz do projeto, com o servidor no ar):

```bash
python3 tools/record.py britador-ciclo.mp4 --plan tools/clips/crusher_sheet.py --url "http://127.0.0.1:8741/" --browser webkit
python3 tools/record.py britador-vertical.mp4 --plan tools/clips/crusher_portrait.py --url "http://127.0.0.1:8741/?layout=figure" --viewport 900x1600 --out-size 1080x1920 --browser webkit
```

## Crédito e licença

O kit e o motor são do inkworks (MIT, Copyright (c) 2026 exploraX, autor Moh4696). Ao copiar qualquer parte do kit para outro repositório, mantenha o aviso de copyright e a licença MIT. Este exemplo não inclui o kit, só o que é específico do britador mais o patch.
