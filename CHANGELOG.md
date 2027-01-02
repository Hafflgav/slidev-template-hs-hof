# Changelog

0.4.0 is the first version with a Git tag and a GitHub release. The versions before it only existed as stages of development in this repository; 0.4.0 contains all their changes.

## 0.4.0 (2027-01-02)

- Works with Slidev 54 as well as 53 (from 53.1 on)
- With Slidev 54, every deck needs the package `@slidev/addon-mermaid`, and the PDF and PNG export needs `@slidev/export`; Slidev 53 already contains both
- Dependencies updated: Slidev 54.0.0, Lucide icons 1.2.170, `markdown-it` 15.3.0

## 0.3.0 (no release of its own)

- New command `hof-handout`: prints Markdown pages as A4 PDFs in the look of the slides, with a demo page in `deck/worksheets/` and rules in `AUTHORING.md`
- For this, `markdown-it` is a new dependency and `playwright-chromium` (1.49 or newer) an optional one that the repository of the deck installs itself
- Helpers that the command shares with the slides are JavaScript now: `utils/isEnglish.mjs`, and `utils/logo.mjs` instead of `utils/logoMotion.ts`

## 0.2.0 (no release of its own)

- The repository is in English: documentation, code comments, messages of the check and the example deck
- Renamed for this: builds put the licence texts into `licenses/` instead of `lizenzen/`; `docs/quellen.md` is now `docs/sources.md`, `docs/logo-herkunft.json` is `docs/logo-provenance.json`; the npm scripts `vorschau`, `vorschau:bild` and `export:klicks` are `preview`, `preview:image` and `export:clicks`
- The emblem moves on title and closing slides as on the university's website and can be turned off with `logoAnimation: false`; in exports, in the overview and with reduced motion it stands still
- An empty margin around the logo in an SVG file is cropped on the slides
- Provenance of the logo file from Wikimedia Commons documented
- Dependencies updated: Slidev 53.5.2, Lucide icons 1.2.168, Playwright 1.66.1, `actions/setup-node` 7.2.0
- Because of the Slidev update, all open windows of a deck now follow each other, no longer only the presenter and audience windows; this can be changed in the navigation bar under "Change sync settings"

## 0.1.0 (no release of its own)

- Theme with twelve layouts: `cover`, `section`, `subsection`, `content`, `content-image`, `compare`, `goodbad`, `hero`, `interactive`, `mermaid`, `diagram`, `closing`
- Components `Agenda`, `Card`, `CardGrid`, `Figure`, `SplitView`, `StepList`, `Step`
- Quiz slide with the component `QuizTime`: animated card stack and podium, texts in German or English
- Logo in the corner and footer with course, chapter and page number
- Source captions, agenda and chapter slides follow the language of the deck: "Source:" and "Chapter 1" in English, otherwise "Quelle:" and "Kapitel 1"
- Fonts Sora and Source Sans 3 in the package, no requests to Google Fonts
- Syntax colours and Mermaid colours from the university's palette, all text pairs with at least 4.5:1
- Check `hof-slides-check` for slide sources and the theme
- Licence of the theme and licence notices in the build under `lizenzen/`
- MIT licence for code, configuration and documentation; name, logo and marks of the university excluded
- Example deck with two chapters
- Documentation of sources, rights and assumptions
