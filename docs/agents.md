# Who builds what in `@open_design/ui` — agent roster (agreed with the owner, 2026-12-05)

The lib grows by domain agents. Each one owns a slice of the code and its own knowledge file. When an agent learns a
new kind of thing (a step form with interdependent steps, a split layout), it writes that down as a recipe in its
knowledge file, a pattern spec and a story. The next time anyone asks for one, the agent builds from the recipe
instead of from zero.

## Roster

| Agent | Owns (code) | Knows (recipes) |
|-------|-------------|-----------------|
| **open-design-ui-maintainer** (exists) | `src/styles/theme.css` (tokens, density, scale), `src/lib/utils.ts`, barrels `index.ts`, `package.json`, changesets, Storybook setup, `SKILL.md` | conventions every agent follows; reviews cross-domain changes; the only one who releases (through `npm-publisher`) |
| **open-design-ui-atoms** | `src/components/ui/*` (primitives), `src/atoms/*`, `src/lib/componentSize.ts` | the size step table, variants, icon-only, states (hover, focus, disabled, loading); how a new primitive takes `size` and tokens |
| **open-design-ui-forms** | `FormField`, inputs built from atoms (`CodeInput`, `SearchSelect`, `ChipPicker`, `MultiSelect`, `ChipMultiSelect`, `TreePicker`, `OptionList`…), `src/patterns/forms`, `src/patterns/auth` | form layouts (card per section, one page, step form), validation and error display, step forms in their variants (linear, branching, steps that depend on earlier answers, steps in a side list, save per step vs at the end), field groups, dirty state |
| **open-design-ui-layouts** | `AppShell`, `Page` / `PageHeader`, `DetailLayout`, `DetailSidePanel`, `SidebarNavLink`, `TabBar`, `AnchorNav`, `SectionCard`, `SettingsGroup`, `src/patterns/settings`, `src/patterns/states` | page shells, sidebars, list / detail, split views, phone vs desktop switches, layout tokens, empty / error / 404 screens |
| **open-design-ui-overlays** | `dialog`, `alert-dialog`, `Modal`, `Sheet`, `ActionSheet`, `DialogProvider`, `Menu`, `OptionsMenu`, `Toast`, `StickyAlert`, `Note` | dialogs and bottom sheets, dropdowns and context menus (sheet on phone), confirms, toasts and notifications, alerts |
| **open-design-ui-integrator** (exists, repo) | nothing in the lib; works in apps | install, wiring, migrate, upgrade by `docs/migrations/` |

Tables stay where they are: `data-table-architect` (global) writes the specs, the maintainer builds them until the data
table grows enough to need its own agent.

## Can / cannot

- A domain agent edits only the files it owns, its own knowledge file and its own pattern specs and stories.
- It never edits tokens or `theme.css`: a missing token is a request to the maintainer, with the reason.
- It uses other domains' components and never forks them: a form agent that needs a new menu behaviour asks the
  overlays agent.
- Every change of a domain agent ends with a changeset; the maintainer reviews and releases. Nobody but the
  maintainer publishes, and only on the owner's yes.
- A new component whose owner is unclear goes to the maintainer, who assigns it and updates this table.

## Where the knowledge lives

- Agent files: `.claude/agents/<agent>.md` in this repo (role, owned files, rules, report). They change with the lib.
- Recipes: `~/.claude/skills/open-design-ui/references/<domain>.md`, one file per domain agent, edited only by
  that agent (committed in `~/.claude` with explicit paths). Global, so app sessions that build UI on the lib read
  them too. `SKILL.md` links them and stays the maintainer's.
- Skills that ship to apps: `skills/<name>/SKILL.md` (in the package; index `skills/README.md`), owned by the
  maintainer. Today: `open-design-ui-migrate`, which runs `docs/migrations/` in an app.
- Pattern specs that ship to apps: `docs/patterns/<domain>*.md` (in the package), with a Storybook story at
  phone and desktop.
- Learning a new kind = one change with: the component or pattern, its story, its pattern spec, and a new recipe
  (when to use it, its variants, its parts, the mistakes to avoid). An agent that built something it has no recipe
  for writes the recipe in the same task.

## How sessions reach them

New agent files load in new sessions. Until then, or from another project, a session briefs a general agent to
read and follow `.claude/agents/<agent>.md` here (same rule as the integrator).
