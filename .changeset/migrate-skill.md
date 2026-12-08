---
'@open_design/ui': patch
---

Ship the agent skill `skills/open-design-ui-migrate` in the package: it moves an app to a newer lib version by running
the guides in `docs/migrations/` in order (find, questions, steps, checks), with optional adoptions (UI tuning,
`UIConfigProvider`). Link it into an app with `ln -sfn ../../node_modules/@open_design/ui/skills/open-design-ui-migrate .claude/skills/open-design-ui-migrate`.
