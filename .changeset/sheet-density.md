---
'@open_design/ui': patch
---

Bottom sheets and drawers open with a short slide (2rem) plus a fade instead of sliding the full height, so a tall sheet no longer crawls in; the phone Dialog uses the same short slide. The Sheet header follows density (row padding, md step text) instead of a fixed large header. Sheet bodies of Select, SearchSelect and the sheet menus use the row padding tokens; SearchSelect rows in a sheet take the md control step (touch size) and lists in a sheet no longer cap their height.
