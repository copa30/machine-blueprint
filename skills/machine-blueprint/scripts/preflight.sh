#!/usr/bin/env bash
# Pré-voo da skill machine-blueprint: confere o que precisa existir antes de escrever código,
# inclusive se um navegador realmente ABRE (importar o playwright não basta).
# Uso: bash preflight.sh [--webkit]
#   (sem opção)  testa o Chromium (com as flags do SwiftShader que as ferramentas do inkworks usam)
#   --webkit     testa também o WebKit, que é o padrão do smoke.py, shoot.py e record.py do inkworks
# Variáveis opcionais:
#   INKWORKS_CHROMIUM       caminho de um Chromium do próprio ambiente (vira executable_path)
#   INKWORKS_CHROMIUM_ARGS  flags extras do Chromium (nunca --hatch-validate-webgl-allowed-domains)
#   INKWORKS_PYTHON         interpretador com o playwright instalado (padrão: python3)
# Só lê o ambiente e abre/fecha um navegador; não instala nada e não baixa nada.
ok=1
say() { printf '%s\n' "$*"; }
need() { say "FALTA: $1"; say "  como resolver: $2"; ok=0; }
dica() { say "  $*"; }

PY="${INKWORKS_PYTHON:-python3}"
want_webkit=0
for a in "$@"; do
  case "$a" in
    --webkit) want_webkit=1 ;;
    -h|--help) grep '^# ' "$0" | sed 's/^# //'; exit 0 ;;
    *) say "opção desconhecida: $a (use --webkit ou --help)"; exit 2 ;;
  esac
done

command -v "$PY" >/dev/null 2>&1 || need "python3" "instale Python 3.9 ou mais novo (ou aponte INKWORKS_PYTHON para um interpretador com o playwright)"
command -v ffmpeg  >/dev/null 2>&1 || need "ffmpeg (só para gravar clipe)" "instale pelo gerenciador de pacotes (brew/apt/winget)"

have_pw=0
if command -v "$PY" >/dev/null 2>&1; then
  if "$PY" -c "import playwright" >/dev/null 2>&1; then
    have_pw=1
  else
    need "Playwright para Python (smoke.py, shoot.py, record.py)" "pip install playwright  (em Linux com PEP 668, use um venv e aponte INKWORKS_PYTHON para ele)  e depois  python3 -m playwright install chromium  (e webkit, se for usar). Sem rede ou com download bloqueado: não tente contornar; use um Chromium do ambiente com INKWORKS_CHROMIUM (veja a seção de ambiente isolado do SKILL.md)"
  fi
fi

# Abre o navegador de verdade, abre uma página e pede um contexto WebGL (o kit precisa dele).
# Códigos de saída: 0 abriu; 2 não abriu; 3 abriu mas sem WebGL.
testa_navegador() {
  local to=()
  command -v timeout >/dev/null 2>&1 && to=(timeout 120)
  "${to[@]}" "$PY" - "$1" <<'PYEOF'
import os, shlex, sys
nome = sys.argv[1]
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        if nome == "chromium":
            kw = {"timeout": 30000,
                  "args": ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
                          + shlex.split(os.environ.get("INKWORKS_CHROMIUM_ARGS", ""))}
            exe = os.environ.get("INKWORKS_CHROMIUM", "").strip()
            if exe:
                kw["executable_path"] = exe
            b = p.chromium.launch(**kw)
        else:
            b = p.webkit.launch(timeout=30000)
        pg = b.new_page()
        pg.set_content("<canvas id=c></canvas>")
        gl = pg.evaluate("!!(document.getElementById('c').getContext('webgl2') || document.getElementById('c').getContext('webgl'))")
        versao = b.version
        b.close()
except Exception as e:
    linhas = [l.strip() for l in str(e).splitlines() if l.strip() and not set(l.strip()) <= set("╔╗╚╝║═ ")]
    print("  " + " | ".join(linhas[:3])[:300])
    sys.exit(2)
print(f"  versão {versao}; WebGL {'ok' if gl else 'INDISPONÍVEL'}")
sys.exit(0 if gl else 3)
PYEOF
}

opcoes_navegador() {
  dica "opções:"
  dica "  1. python3 -m playwright install $1   (só se o download for permitido aqui; se vier bloqueado, não tente contornar)"
  dica "  2. use um Chromium do próprio ambiente: export INKWORKS_CHROMIUM=/caminho/do/chromium  e rode o pré-voo de novo."
  dica "     As ferramentas (smoke.py, shoot.py, record.py) só leem essa variável depois do patch inkworks-ambiente.patch (britador/LEIA-ME.md)."
  if [ "$1" = webkit ]; then
    dica "  3. em Linux, o WebKit costuma faltar bibliotecas do sistema: python3 -m playwright install-deps webkit (pede sudo)"
    dica "  ou rode as ferramentas com --browser chromium e teste só o Chromium (sem --webkit)."
  fi
}

chromium_ok=0
webkit_ok=0
if [ "$have_pw" = 1 ]; then
  if [ -n "${INKWORKS_CHROMIUM:-}" ]; then
    say "INKWORKS_CHROMIUM definida: $INKWORKS_CHROMIUM"
    if [ ! -f "$INKWORKS_CHROMIUM" ] || [ ! -x "$INKWORKS_CHROMIUM" ]; then
      need "um Chromium executável em INKWORKS_CHROMIUM" "o caminho acima não existe ou não é executável; corrija a variável ou apague-a (unset INKWORKS_CHROMIUM) para usar o Chromium do Playwright"
      chromium_skip=1
    fi
  fi
  if [ -z "${chromium_skip:-}" ]; then
    say "Testando o lançamento do Chromium${INKWORKS_CHROMIUM:+ (executable_path)}..."
    out=$(testa_navegador chromium); rc=$?
    say "$out"
    if [ $rc = 0 ]; then
      chromium_ok=1; say "Chromium: abriu"
    elif [ $rc = 3 ]; then
      need "WebGL no Chromium" "o navegador abriu, mas sem WebGL; o kit não renderiza. Tente outro Chromium (INKWORKS_CHROMIUM) ou confira as flags em INKWORKS_CHROMIUM_ARGS"
    else
      need "um Chromium que abra" "o lançamento falhou (mensagem acima)."
      opcoes_navegador chromium
    fi
  fi
  if [ "$want_webkit" = 1 ]; then
    say "Testando o lançamento do WebKit..."
    out=$(testa_navegador webkit); rc=$?
    say "$out"
    if [ $rc = 0 ]; then
      webkit_ok=1; say "WebKit: abriu"
    elif [ $rc = 3 ]; then
      need "WebGL no WebKit" "o WebKit abriu, mas sem WebGL; use --browser chromium nas ferramentas"
    else
      need "um WebKit que abra" "o lançamento falhou (mensagem acima)."
      opcoes_navegador webkit
    fi
  fi
fi

found=""
for d in \
  "$PWD/.cursor/skills/inkworks" "$PWD/.agents/skills/inkworks" "$PWD/.claude/skills/inkworks" \
  "$HOME/.cursor/skills/inkworks" "$HOME/.agents/skills/inkworks" "$HOME/.claude/skills/inkworks" \
  "$HOME/.config/muse/skills/inkworks" "$HOME/workspace/custom-skills/inkworks"; do
  [ -f "$d/SKILL.md" ] && found="$d" && break
done
if [ -n "$found" ]; then
  say "inkworks encontrado em: $found"
  [ -f "$found/scripts/new_project.py" ] || need "scripts/new_project.py dentro do inkworks" "reinstale o inkworks"
else
  need "skill inkworks" "npx skills add Moh4696/inkworks-skill   (ou clone https://github.com/Moh4696/inkworks-skill e copie skills/inkworks para a pasta de skills do seu agente). Versão testada: 1.1.0, commit 8769b7d4191088a94448294d7bd28ae84d34906c"
fi

if [ "$ok" = 1 ]; then
  say "PRÉ-VOO OK (navegadores que abriram:$([ $chromium_ok = 1 ] && printf ' chromium')$([ $webkit_ok = 1 ] && printf ' webkit'))"
  if [ $chromium_ok = 1 ] && [ $webkit_ok = 0 ]; then
    say "  use --browser chromium em smoke.py, shoot.py e record.py (o padrão deles é webkit; com INKWORKS_CHROMIUM definida e o patch de ambiente aplicado, o chromium é escolhido sozinho)."
  fi
else
  say "PRÉ-VOO FALHOU: resolva os itens acima e comece uma nova sessão do agente"
  exit 1
fi
