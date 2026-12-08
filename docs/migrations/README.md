# Migration guides

One file per breaking change. Each one ships in the package (`node_modules/@open_design/ui/docs/migrations/`), so
an app can be moved when someone asks for it, long after the release, without the lib repo.

They are run by the skill `skills/open-design-ui-migrate` (shipped in the package too) and written for the
`open-design-ui-integrator` agent (lib repo `.claude/agents/`) in upgrade mode, and are
readable by a person. Every guide has the same parts:

1. **What changed and why**, in a few lines.
2. **Find**: the greps / symbol searches that list what in the app is affected.
3. **Questions**: what the app must decide, where the answer may already be written (the app's CLAUDE.md, its owner
   agent or skills, its look), and the default to propose when it is not.
4. **Steps**, in order, each with its check.
5. **Done when**: the checks that close the migration.

| Guide | Release | Breaking |
|-------|---------|----------|
| [density-scale-size.md](density-scale-size.md) | next major | one size scale `xs/sm/md/lg`, `iconOnly`, sizes from density tokens |
