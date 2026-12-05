# machine-blueprint (Prancha de máquina)

**English summary.** A reusable agent skill (SKILL.md format; works in Cursor, Claude Code and Muse Code) that teaches a coding agent to build an animated, interactive 3D engineering plate of a machine with a mechanical cycle (jaw crusher, pump, turbine, engine, mill, conveyor), with numbered callouts. It is a recipe layer on top of [inkworks-skill](https://github.com/Moh4696/inkworks-skill) by Moh4696 (MIT), which provides the engine, the visual style and the tools; install inkworks as well. The recipe and the worked example (a jaw crusher) are written in Brazilian Portuguese for now. Install: copy `skills/machine-blueprint/` into your agent's skills folder (paths below). Limits: it only suits mechanical machines driven by one cycle variable. A human-brain test with the same engine came out poor, so do not use it for organic shapes or anatomy. v3 adds support for isolated environments (browser provided by the environment via `INKWORKS_CHROMIUM`, `file://` pages, offline), a pre-flight that really launches a browser, and guidance for continuous processes (mill, conveyor, pump); it was tested by a Muse chat agent on 2026-12-04, which built a ball mill with it.


Skill reutilizável, em português do Brasil, que ensina um agente de código a produzir uma prancha de engenharia 3D interativa e animada de uma máquina de ciclo mecânico. O visual e o kit vêm do inkworks; esta pasta é só a receita (o que pedir, como verificar, o que não tentar, e um exemplo baseado no britador de mandíbulas).

Arquivos:

- `skills/machine-blueprint/SKILL.md`: instruções do agente, no formato aberto Agent Skills (frontmatter com `name` e `description`).
- `skills/machine-blueprint/exemplo-britador.md`: modelo parametrizado, exemplo preenchido do britador, checklist e lições.
- `skills/machine-blueprint/referencia-mecanismo.md`: o contrato do arquivo de mecanismo (campos, `pose()`, fases, callouts).
- `skills/machine-blueprint/scripts/preflight.sh`: confere Python, Playwright, ffmpeg e o inkworks antes de começar e abre de verdade um navegador (Chromium; WebKit com `--webkit`; aceita `INKWORKS_CHROMIUM`).
- `skills/machine-blueprint/britador/`: o britador de mandíbulas completo e funcional (mecanismo `crusher.js`, planos de clipe, dois patches do kit e o resumo técnico tirado do código). Os patches são `inkworks-ajustes.patch` (textos em português, opções do `record.py`) e `inkworks-ambiente.patch` (ambientes isolados).

Ao instalar, a pasta da skill deve se chamar `machine-blueprint`, para bater com o campo `name` do `SKILL.md`.

Versão da skill: **v3**.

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

O Muse Code (agente de código da Meta, no terminal; documentação em [Muse Code](https://dev.meta.ai/docs/muse-code) e [Skills](https://meta-models.github.io/muse-code-sdk/next/guides/extend/skills/)) aceita o mesmo formato `SKILL.md`. **Testada no chat do Muse em 04/12/2026** (relato do teste, não reproduzido aqui): um agente do Muse construiu um moinho de bolas do zero com esta skill (então na v2), o smoke passou nos dois layouts e três tamanhos e ele gravou um clipe de 26 s. Para isso precisou de patches locais: navegador do ambiente via `executable_path`, páginas `file://`, o erro da fonte do Google offline, a espera do fim da transição no smoke e as opções do `record.py`. Esses ajustes agora fazem parte da skill (`britador/inkworks-ambiente.patch` e o pré-voo). O moinho não está neste repositório e os valores dele eram provisórios. Em ambiente de chat isolado: use `INKWORKS_CHROMIUM` com o Chromium do ambiente, não contorne bloqueio de download e não passe `--hatch-validate-webgl-allowed-domains` (sai com erro 13). Detalhes na seção "Ambiente isolado" do `SKILL.md`.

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

## Histórico

- **v3 (2026-12-04):** navegador do ambiente via `INKWORKS_CHROMIUM`; pré-voo que abre um navegador de verdade (Chromium, e WebKit com `--webkit`) e checa WebGL; `inkworks-ambiente.patch` (`smoke.py`, `shoot.py` e `record.py` com `executable_path`, `file://`, erro de fonte offline ignorado e espera do fim da transição no smoke); seção de ambiente isolado; máquina sem exemplo parecido (`--from starter`); processo contínuo e fases sobrepostas (exemplo resumido do moinho); limite de 4 leituras no painel da folha; gancho nos primeiros segundos do clipe; relato do teste no Muse.
- **v2:** pré-voo, contrato do mecanismo, britador funcional e ajustes para o Muse.
- **v1:** primeira publicação da receita.
