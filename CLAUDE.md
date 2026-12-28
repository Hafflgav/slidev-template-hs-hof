# CLAUDE.md

This repository is the Slidev theme `slidev-theme-hs-hof` (root folder) with an example deck in `deck/`.

The project language is English, in British spelling: code, comments, documentation, messages, the example deck, commit messages, and the titles and descriptions of pull requests. Decks that use the theme can be in any language. Exception: the theme's own labels on slides, such as "Quelle:", are German by default.

@AUTHORING.md

## Changes to the theme

- The design is based on the website of Hochschule Hof and, as soon as there is one, on its official guideline. The Miragon template only contributes mechanics, never design. Record new values, deviations and assumptions in `docs/sources.md`.
- Colour values are only in `styles/theme.css`. `setup/mermaid.ts` and `setup/shiki.ts` need literals and mirror these values.
- Use fixed px sizes on the 980 px wide slide, no `vw` units: the screen and the PDF should look the same.
- Every layout needs a demo slide with a complete hint block; add new layouts to `AUTHORING.md` and `README.md`.
- `deck/brand/` stays local. Never commit the university's logo, not even in exports or screenshots. Renew `docs/preview.png` only with `npm run preview:image`; the script moves `deck/brand` aside while it captures the slides, so that the picture shows the placeholder.
- What the commands in `bin/` share with the slides is in `utils/*.mjs`, not in TypeScript: Node does not load `.ts` files from `node_modules`, where the theme is in other repositories.
- Before you finish: run `npm run check`, `npm test` and `npm run build`, export the affected slides with `npm run preview -- --range N` and look at them in `.slidev/preview/`. After changes to the handouts, run `npm run handouts` and look at the PDF in `handouts/`.
- Only when explicitly asked: `npm publish`, remove `private`, change the licence, set tags, push.
