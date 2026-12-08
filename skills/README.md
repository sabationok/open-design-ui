# Skills that ship with `@open_design/ui`

Agent skills for apps that use the lib. They ship in the package (`node_modules/@open_design/ui/skills/`), so an
app session reads the version that matches the installed lib. Link one into the app to load it as a skill:

```bash
mkdir -p .claude/skills && ln -sfn ../../node_modules/@open_design/ui/skills/<name> .claude/skills/<name>
```

| Skill | Use when |
|-------|----------|
| [open-design-ui-migrate](open-design-ui-migrate/SKILL.md) | moving an app to a newer lib version, across a breaking release above all; runs the guides in `docs/migrations/` |

Owned by `open-design-ui-maintainer`. A skill here is for apps; skills for work on the lib itself live in
`~/.claude/skills/open-design-ui/`.
