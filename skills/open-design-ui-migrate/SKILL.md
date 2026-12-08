---
name: open-design-ui-migrate
description: Use when an app that uses @open_design/ui moves to a newer version of the lib, above all across a breaking (major) release — "онови лібу", "переведи на нову мажорну версію", "мігруй на нову версію open-design", bump of @open_design/ui, renamed sizes, density / scale / font attributes, UIConfigProvider, typecheck errors after a lib upgrade. Not for installing the lib into an app for the first time (open-design-ui-integrator, integrate mode) and not for changing the lib itself.
---

# Migrating an app to a newer @open_design/ui

This skill ships in the package (`node_modules/@open_design/ui/skills/open-design-ui-migrate/`) next to the guides it
runs (`node_modules/@open_design/ui/docs/migrations/`). Read it from the version you are moving **to**: a newer
release may add guides and steps.

To load it as a skill in an app session, link it into the app's skills folder:

```bash
mkdir -p .claude/skills && ln -sfn ../../node_modules/@open_design/ui/skills/open-design-ui-migrate .claude/skills/open-design-ui-migrate
```

Without the link, read this file and follow it.

## Rules

- One app at a time, only when someone asks for it. Never migrate other apps "while you are at it".
- You change the app, never the lib. A missing prop, token or component is a request to `open-design-ui-maintainer`
  with the file and line from the app, not a local fork.
- Typecheck does not prove a migration: renamed sizes keep valid names with new pixels. The guide's **Find**
  greps are mandatory and every hit is read.
- Ask only what the app has not decided. Its answers go into the app's `CLAUDE.md`, so the next upgrade asks nothing.
- No Google Chrome for checks (headless included): look at the screens in the built-in browser or the app's own
  dev preview.

## 1. Where you are

1. Installed version: `node -p "require('@open_design/ui/package.json').version"` (or the lockfile).
2. Target: `npm view @open_design/ui dist-tags`. `latest` with a `^` range by default; `dev` only when the caller
   asks, pinned to the exact snapshot.
3. The app's owner and rules, in this order: the app's `CLAUDE.md` (UI, design, "who owns what", "UI tuning"),
   `.claude/skills/*`, `.claude/agents/*` (a `<app>-ui` or `<app>-maintainer` agent owns the screens: questions and
   look decisions go through it).

## 2. What changed

1. Bump with the app's own package manager, nothing else in the same commit.
2. Read `node_modules/@open_design/ui/CHANGELOG.md` from the installed version to the target. Mark every
   **major** entry and every "look change" line.
3. Open `node_modules/@open_design/ui/docs/migrations/README.md`. Its table maps breaking changes to guides. Every
   guide whose release falls between the two versions is run, oldest first.
4. A major entry without a guide: the CHANGELOG text is the guide. Turn it into Find / Steps the same way and note
   it in the report, so the maintainer can add a real guide.

## 3. Run each guide

Every guide has the same five parts; follow them in order, do not skip one:

1. **What changed and why**: read, do not act.
2. **Find**: run every search from the app root. Prefer the IDE's symbol search (WebStorm MCP `search_symbol`) for
   component and type names when the IDE has the app open; multi-line `rg -U` for JSX props as the guide shows.
   Keep the hit list: it is the work list and the report's evidence.
3. **Questions**: answer from step 1's sources first. Ask the user (or the owner agent) the rest one at a time,
   each with the guide's default and why.
4. **Steps**: in order, each with its check. Commit per step when the app's history is reviewed by people.
5. **Done when**: every check passes, or the report says which did not and why.

## 4. Optional adoptions

Not breaking, offered once, adopted only on a yes:

- **UI tuning** (density release): `data-density`, `data-density-phone`, `data-scale`, `data-font` on `<html>`.
  The density guide covers it; Storybook's "UI tuning" panel exports the attributes and token overrides for an app.
- **Presentation** (`UIConfigProvider`, release after density): how menus, context menus and selects open per
  width (`native` / `lib` / `sheet`), with an optional user preference saved under a `storageKey`. Spec:
  `docs/patterns/presentation.md` in the package. Without the provider every component looks as before, so an app
  that does not ask for it changes nothing. When adopted: one provider at the app root, a stable (memoized or
  module-level) `config` object, and a settings row only if the app wants users to choose.

## 5. Check and record

- Typecheck, build and lint of the app pass; the guide greps come back clean.
- Main screens at desktop and phone (390) width, light and dark: a table, a form, a dialog, a menu, the navigation.
  Fix what reads wrong with `size` at the call site or a token, never with class overrides.
- The app's `CLAUDE.md` has a short "UI tuning" section: lib version, the four attributes, overridden tokens,
  presentation config if any, and why.
- Remove what the migration made obsolete in the app: its `max-sm:` size hacks, local copies replaced by lib
  components, wrappers that only renamed sizes.

## Report

Short, to the caller: the version moved from and to; which guides ran; what the app decided (and where it is
written); what stayed local and why; the requests sent to the maintainer; what was not checked.
