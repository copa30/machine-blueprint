# machine-blueprint (Prancha de máquina)

**English summary.** A reusable agent skill (SKILL.md format; works in Cursor, Claude Code and Muse Code) that teaches a coding agent to build an animated, interactive 3D engineering plate of a machine with a mechanical cycle (jaw crusher, pump, turbine, engine, mill, conveyor), with numbered callouts. It is a recipe layer on top of [inkworks-skill](https://github.com/Moh4696/inkworks-skill) by Moh4696 (MIT), which provides the engine, the visual style and the tools; install inkworks as well. The recipe and the worked example (a jaw crusher) are written in Brazilian Portuguese for now. Install: copy `skills/machine-blueprint/` into your agent's skills folder (paths below). Limits: it only suits mechanical machines driven by one cycle variable. A human-brain test with the same engine came out poor, so do not use it for organic shapes or anatomy.


Skill reutilizável, em português do Brasil, que ensina um agente de código a produzir uma prancha de engenharia 3D interativa e animada de uma máquina de ciclo mecânico. O visual e o kit vêm do inkworks; esta pasta é só a receita (o que pedir, como verificar, o que não tentar, e um exemplo baseado no britador de mandíbulas).

Arquivos:

- `skills/machine-blueprint/SKILL.md`: instruções do agente, no formato aberto Agent Skills (frontmatter com `name` e `description`).
- `skills/machine-blueprint/exemplo-britador.md`: modelo parametrizado, exemplo preenchido do britador, checklist e lições de custo.

Ao instalar, a pasta da skill deve se chamar `machine-blueprint`, para bater com o campo `name` do `SKILL.md`.

## Crédito e licença

O motor desta prancha é o [inkworks-skill](https://github.com/Moh4696/inkworks-skill), licença MIT, Copyright (c) 2026 exploraX, autor [Moh4696](https://github.com/Moh4696). O README e o `LICENSE` oficiais estão no repositório. Esta receita não substitui esse software e não deve ser distribuída como se fosse o inkworks.

Para gerar uma prancha, instale também o inkworks (`npx skills add Moh4696/inkworks-skill`, ou o caminho de plugin / `install.sh` descrito no README dele) e mantenha o aviso de copyright e a licença MIT em qualquer cópia do kit.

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

O Muse Code (agente de código da Meta, documentação em [Skills](https://meta-models.github.io/muse-code-sdk/next/guides/extend/skills/) e [Extending and automating](https://dev.meta.ai/docs/muse-code/extending)) aceita o mesmo formato `SKILL.md`. Conferido na documentação do Muse Code 1.3.0.

Num projeto (caminho recomendado): `.agents/skills/machine-blueprint/SKILL.md`. O Muse Code também varre `.claude/skills/` e `.codex/skills/` no repositório. Skills de projeto só carregam depois que a área de trabalho é considerada confiável.

Para todos os projetos:

- `~/.config/muse/skills/machine-blueprint/` (ou `$XDG_CONFIG_HOME/muse/skills/`), destino de `muse skills install --scope user`
- `~/.agents/skills/machine-blueprint/`
- por padrão, também `~/.claude/skills/` e as skills pessoais do Codex

Comando oficial para validar e instalar no escopo do usuário:

```bash
muse skills validate ./skills/machine-blueprint
muse skills install ./skills/machine-blueprint --scope user
```

Há outro produto da Meta chamado só de Muse (assistente pessoal). Nas páginas públicas consultadas não há um modo documentado de importar `SKILL.md`; isso não foi confirmado como suportado. Se "Muse" no seu caso for o Muse Code, a instalação acima vale. Se for o aplicativo pessoal, não afirme que esta pasta carrega sozinha.

### Outras ferramentas que leem SKILL.md

O formato segue a [especificação Agent Skills](https://agentskills.io/specification): um diretório com `SKILL.md`, frontmatter com `name` e `description`, e o corpo em Markdown. Ferramentas que adotam esse padrão (por exemplo Codex, Gemini CLI e o atalho `npx skills add`, citados no próprio inkworks) devem enxergar esta skill se ela estiver no diretório que cada uma documenta. Confirme o caminho no manual da ferramenta antes de afirmar que a instalação está feita.

Depois de copiar a pasta, abra uma nova sessão do agente.
