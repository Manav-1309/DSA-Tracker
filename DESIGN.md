# DSA Tracker design reference

Use a dark, compact problem index for a single learner. Put topics in a desktop rail, and use a topic picker on smaller screens. Give the list most of the width. Make titles primary and keep difficulty, source, and resource links easy to scan. The dataset supplies the page's content and counts.

| Decision | Reference |
| --- | --- |
| Color | Charcoal canvas `#101113`, raised surfaces `#181a1d` and `#202226`, border `#2c3035`, text `#f1f3f2`, muted text `#a6aca9`, green accent `#6ee7a0` |
| Type | Inter, with system sans fallback. 36px page title, 17px section titles, 14px row titles and controls, 12px supporting labels. Tabular numerals for aligned counts. |
| Spacing | 4, 8, 12, 16, 24, 32, and 48px. Use separators within lists and a 10px radius on containers. Cap the content width at 1280px. |
| Interaction | Astryx Neutral in dark mode. Visible keyboard focus. Wrap rows and filters on narrow screens, and use text for difficulty and link qualifiers. |
| Motion | Immediate disclosure and filtering in Phase 1. Follow reduced-motion preferences when adding motion in Phase 4. |

UI/UX Pro Max supplied the dark developer-tool direction, green, and Inter. The brief's single-accent requirement takes precedence over its amber accent recommendation. Hallmark's app-screen guidance supplies the index layout and restrained chrome. The saved palette supplies the color reference for subsequent phases.
