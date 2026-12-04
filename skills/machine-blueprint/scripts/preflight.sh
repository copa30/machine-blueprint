#!/usr/bin/env bash
# Pré-voo da skill machine-blueprint: confere o que precisa existir antes de escrever código.
# Uso: bash preflight.sh        (só lê o ambiente, não instala nada)
ok=1
say() { printf '%s\n' "$*"; }
need() { say "FALTA: $1"; say "  como resolver: $2"; ok=0; }

command -v python3 >/dev/null 2>&1 || need "python3" "instale Python 3.9 ou mais novo"
command -v ffmpeg  >/dev/null 2>&1 || need "ffmpeg (só para gravar clipe)" "instale pelo gerenciador de pacotes (brew/apt/winget)"

if command -v python3 >/dev/null 2>&1; then
  python3 -c "import playwright" >/dev/null 2>&1 \
    || need "Playwright para Python (smoke.py, shoot.py, record.py)" "pip install playwright  (em Linux com PEP 668, use um venv)  e depois  python3 -m playwright install webkit chromium"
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

if [ "$ok" = 1 ]; then say "PRÉ-VOO OK"; else say "PRÉ-VOO FALHOU: resolva os itens acima e comece uma nova sessão do agente"; exit 1; fi
