# machine-blueprint (Prancha de máquina)

**English summary.** A reusable agent skill (SKILL.md format; works in Cursor, Claude Code and Muse Code) that teaches a coding agent to build an animated, interactive 3D engineering plate of a machine with a mechanical cycle (jaw crusher, pump, turbine, engine, mill, conveyor), with numbered callouts. It is a recipe layer on top of [inkworks-skill](https://github.com/Moh4696/inkworks-skill) by Moh4696 (MIT), which provides the engine, the visual style and the tools; install inkworks as well. The recipe and the worked example (a jaw crusher) are written in Brazilian Portuguese for now. Install: copy `skills/machine-blueprint/` into your agent's skills folder (paths below). Limits: it only suits mechanical machines driven by one cycle variable. A human-brain test with the same engine came out poor, so do not use it for organic shapes or anatomy.


Skill reutilizável, em português do Brasil, que ensina um agente de código a produzir uma prancha de engenharia 3D interativa e animada de uma máquina de ciclo mecânico. O visual e o kit vêm do inkworks; esta pasta é só a receita (o que pedir, como verificar, o que não tentar, e um exemplo baseado no britador de mandíbulas).

Arquivos:

- `skills/machine-blueprint/SKILL.md`: instruções do agente, no formato aberto Agent Skills (frontmatter com `name` e `description`).
- `skills/machine-blueprint/exemplo-britador.md`: modelo parametrizado, exemplo preenchido do britador, checklist e lições.
- `skills/machine-blueprint/referencia-mecanismo.md`: o contrato do arquivo de mecanismo (campos, `pose()`, fases, callouts).
- `skills/machine-blueprint/scripts/preflight.sh`: confere Python, Playwright, ffmpeg e o inkworks antes de começar.
- `skills/machine-blueprint/britador/`: o britador de mandíbulas completo e funcional (mecanismo `crusher.js`, planos de clipe, ajustes ao kit em forma de patch e o resumo técnico tirado do código).

Ao instalar, a pasta da skill deve se chamar `machine-blueprint`, para bater com o campo `name` do `SKILL.md`.

## Crédito e licença

O motor desta prancha é o [inkworks-skill](https://github.com/Moh4696/inkworks-skill), licença MIT, Copyright (c) 2026 exploraX, autor [Moh4696](https://github.com/Moh4696). O README e o `LICENSE` oficiais estão no repositório. Esta receita não substitui esse software e não deve ser distribuída como se fosse o inkworks.

Versão testada do inkworks: 1.1.0, commit `8769b7d4191088a94448294d7bd28ae84d34906c`. Para gerar uma prancha, instale também o inkworks (`npx skills add Moh4696/inkworks-skill`, ou o caminho de plugin / `install.sh` descrito no README dele) e mantenha o aviso de copyright e a licença MIT em qualquer cópia do kit.

## Instalação

A unidade a copiar é a pasta `skills/machine-blueprint/` (com o `SKILL.md` no topo).

### Cursor

Num projeto:

- `.cursor/skills/machine-blueprint/`
- ou `.agents/skills/machine-blueprint/`

Para todos os projetos nesta máquina:

- `~/.cursor/skills/machine-blueprint/`
- ou `~/.agents/skills/machine-blueprint/`

Fonte: [Agent skills](https://cursor.com/docs/skills) do Cursor (Agents Window). A mesma página registra que, por compatibilidade, o Cursor também lê `.claude/skills/` e `.codex/skills/`. Skills só em `~/.agents/skills/` podem não ir automaticamente para Cloud Agents; `~/.cursor/skills/` é o caminho de usuário que a documentação associa à sincronização.

### Claude Code

Num projeto: `.claude/skills/machine-blueprint/SKILL.md` (vale commitar para o time).

Para todos os projetos nesta máquina: `~/.claude/skills/machine-blueprint/SKILL.md`.

Fonte: [Extend Claude with skills](https://code.claude.com/docs/en/skills). A documentação do Claude Code avisa que sessões na nuvem e no Cowork não leem `~/.claude/skills/` da sua máquina; nesse caso, coloque a skill no repositório ou habilite-a na conta do claude.ai.

### Muse Code

O Muse Code (agente de código da Meta, no terminal; documentação em [Muse Code](https://dev.meta.ai/docs/muse-code) e [Skills](https://meta-models.github.io/muse-code-sdk/next/guides/extend/skills/)) aceita o mesmo formato `SKILL.md`. Um agente Muse leu esta skill e produziu um plano coerente com ela, mas a máquina nunca foi montada de ponta a ponta no Muse; não afirme isso antes de testar.

No terminal, num projeto (caminho recomendado): `.agents/skills/machine-blueprint/SKILL.md`. O Muse Code também varre `.claude/skills/` e `.codex/skills/` no repositório. Skills de projeto só carregam depois que a área de trabalho é considerada confiável.

No terminal, para todos os projetos:

- `~/.config/muse/skills/machine-blueprint/` (ou `$XDG_CONFIG_HOME/muse/skills/`), destino de `muse skills install --scope user`
- `~/.agents/skills/machine-blueprint/`

```bash
muse skills validate ./skills/machine-blueprint
muse skills install ./skills/machine-blueprint --scope user
```

Num Muse que roda dentro de um chat (ambiente do chat, não o terminal), o relato de um teste foi que a pasta de skills fica em `~/workspace/custom-skills/machine-blueprint/`. Esse caminho é diferente do do terminal e não está na documentação pública; confira no próprio agente.

**O inkworks precisa estar ao lado.** A skill não funciona sozinha: instale o inkworks na mesma pasta de skills (`npx skills add Moh4696/inkworks-skill` ou copie `skills/inkworks` de [Moh4696/inkworks-skill](https://github.com/Moh4696/inkworks-skill)) e comece uma nova sessão. Rode `bash scripts/preflight.sh` (dentro da pasta da skill) para conferir o ambiente antes de pedir uma máquina.

### Outras ferramentas que leem SKILL.md

O formato segue a [especificação Agent Skills](https://agentskills.io/specification): um diretório com `SKILL.md`, frontmatter com `name` e `description`, e o corpo em Markdown. Ferramentas que adotam esse padrão (por exemplo Codex, Gemini CLI e o atalho `npx skills add`, citados no próprio inkworks) devem enxergar esta skill se ela estiver no diretório que cada uma documenta. Confirme o caminho no manual da ferramenta antes de afirmar que a instalação está feita.

Depois de copiar a pasta, abra uma nova sessão do agente.
