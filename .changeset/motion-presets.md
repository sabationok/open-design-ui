---
'@open_design/ui': minor
---

Shared motion presets: `MOTION` (exported) holds every animation of the lib (fade, pop, sheetBottom, drawerRight, sheetBottomOnPhone, appear, rise, transition, transitionOpacity, rotate, collapse, spin), and the new tokens `--ds-motion-fast`, `--ds-motion-base` and `--ds-motion-ease` set speed and curve for all of them. Dialog, AlertDialog, Sheet, the long-press menu, TreePicker, Insight, Fold, SettingsGroup, JSONViewer, JSONPathPicker, BarList, CheckList, Switch and the spinners now use them. Look changes: AlertDialog now fades and zooms in like Dialog; dialog and overlay animations respect reduced motion; on phones a dialog sheet slides without the zoom; chevrons all turn at the same speed. New gallery page Foundations / Motion.
