# Slidev template for Hochschule Hof

A reusable [Slidev](https://sli.dev) template for courses, in the look of the website of Hochschule Hof (Hof University of Applied Sciences). It contains a theme with twelve layouts, an example deck, a command that prints worksheets as A4 PDFs, a check for slide sources and this guide.

> **Unofficial.** Hochschule Hof has not approved this template. Its logo is not in the repository, because the rights to use it are not clarified yet. Origin, rights and assumptions are described in [docs/sources.md](docs/sources.md).

![Preview of the example deck with a logo placeholder: title slide, chapter slide, content slide with colour tiles and closing slide](docs/preview.png)

## Quick start

```bash
git clone https://github.com/Hafflgav/slidev-template-hs-hof.git
cd slidev-template-hs-hof
npm ci
npm run dev
```

`npm run dev` opens the example deck in the browser at http://localhost:3030.

## Requirements

- Node.js 22.22 or newer and npm. Tested with Node.js 22.24, 24.24 and 26.15.
- Chromium for the export as PDF or PNG and for handouts. `npm ci` downloads it once through `playwright-chromium` (unpacked about 620 MB on macOS, 750 MB on Linux and 1.1 GB on Windows). If you need neither, set `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` first.

From npm 12 on, install scripts of dependencies are blocked. `allowScripts` in `package.json` allows the script of `playwright-chromium`. `fsevents` does not need its script, because it already ships the compiled file, and stays blocked.

## Set up the logo

The theme looks for the logo at `brand/logo.svg` in the deck's folder, so here at `deck/brand/logo.svg`. Without the file, the slides show a dashed placeholder.

1. **Recommended:** ask the university's communications team for an approved logo file and save it as `deck/brand/logo.svg` (`logo.png` and `logo.webp` work too). Then record its provenance in [docs/logo-provenance.json](docs/logo-provenance.json), otherwise `npm run check` reports an error.
2. **Until then:** download [Logo_Hochschule_Hof.svg](https://commons.wikimedia.org/wiki/File:Logo_Hochschule_Hof.svg) from Wikimedia Commons and save it there. Its provenance is already recorded.

   ```bash
   mkdir -p deck/brand
   cp ~/Downloads/Logo_Hochschule_Hof.svg deck/brand/logo.svg
   ```

3. **Or:** `bash scripts/logo-from-flyer.sh` creates the file locally from a public flyer of the university and compares it with the documented checksums. This needs `curl`, `pdftocairo` (Poppler, for example `brew install poppler`), `python3` and `shasum`. Tested with Poppler 26.11.0 and cairo 1.18.6.

Options 2 and 3 are not approved: slides, PDFs and builds that students receive or that are published contain the logo (open point 1 in [docs/sources.md](docs/sources.md)).

Do not commit the logo file. `deck/brand/` is in `.gitignore`. `npm run check` finds copies of the logo file outside `deck/brand/` before you commit. If `deck/brand/` or exports were committed anyway, the CI only reports it after the push.

### Animation

On title and closing slides, the emblem moves as in the header of the university's website. In the corner of content slides, in the overview and in exports it stands still, and so it does on devices with the setting "Reduce motion". To turn the motion off, add this to the headmatter of `slides.md`:

```yaml
themeConfig:
  logoAnimation: false
```

The theme recognises the emblem in the SVG file automatically and then crops an empty margin around the logo. If it does not recognise it, for example in PNG and WebP files, it shows the file unchanged.

## Commands

| Command | Result |
|---|---|
| `npm run dev` | preview with live updates; `o` opens the overview, the presenter mode is at http://localhost:3030/presenter/ |
| `npm run check` | check of the slide sources and the theme, see below |
| `npm run build` | static website in `deck/dist` |
| `npm run export` | `slides.pdf`, one page per slide in its final state |
| `npm run export:clicks` | `slides-clicks.pdf`, one page per click step |
| `npm run preview` | every slide as PNG in `.slidev/preview/`; a single one with `npm run preview -- --range 5` |
| `npm run handouts` | the demo page as `handouts/order-process.pdf`, see [Print handouts](#print-handouts) |
| `npm run preview:image` | renews `docs/preview.png` from slides 1, 3, 6 and 19; moves `deck/brand/` aside for a moment, so that the picture shows the placeholder |

More options:

- Build without speaker notes, for example for a public page: `npx slidev build deck/slides.md --without-notes`
- Build for a sub-path, as on GitHub Pages: `npx slidev build deck/slides.md --base /slidev-template-hs-hof/`
- PDF with an installed Chrome instead of the downloaded Chromium: `npx slidev export deck/slides.md --executable-path "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`

By default, a build contains the speaker notes and, if it exists locally, the logo. Before you publish a build, for example on GitHub Pages, remember that the logo is not approved yet. The build puts the licence of the theme and the licence notices for fonts, icons and adopted code into `licenses/`.

## The check

`npm run check` runs `bin/check.mjs`. It needs no browser and stops with exit code 1 if there are errors.

| Rule | Checks |
|---|---|
| `theme-missing` | a theme path such as `./node_modules/slidev-theme-hs-hof` leads to an installed theme; otherwise Slidev itself builds without errors, but without layouts |
| `sanctioned-layout` | only layouts of the theme or your own layouts in the deck's `layouts/` folder |
| `invalid-option` | valid values for `color`, `side`, `fit`, `leftIsGood` and the colour of `Card` |
| `no-raw-html` | no raw HTML, only Markdown and components (`sub`, `sup` and `kbd` are allowed) |
| `unknown-component` | only components that exist (theme, Slidev, your own `components/` folder) |
| `no-hardcoded-color` | no colour values in attributes, frontmatter and Mermaid diagrams |
| `no-style-override` | `style` only for spacing and size, no colour classes, not even in the frontmatter or in MDC attributes such as `{.text-red-500}` |
| `unknown-icon` | icons exist in Lucide, and `icon` is written as a full class, for example `i-lucide-pencil` |
| `heading-single-line` | no forced line break in the title |
| `image-alt` | alternative text for images and diagrams |
| `resources-path`, `resources-missing` | paths under `/resources/…` exist, and they are not in Markdown images, which would break the build |

It reports the following as hints, without failing: titles that are too long, lists with more than five items (more than four in `compare`, `content-image` and `goodbad`) or nested items, code blocks from 13 lines on, lines of code with more than 80 characters (more than 40 in a column of `compare`, `content-image` and `goodbad`), tables from eight rows on, pie charts with more than four slices, an agenda without chapters, and contact lines without a blank line between them. With `--self`, as in this repository, it also checks that all colour tokens in use are defined, that colour values are only in `styles/theme.css`, `setup/mermaid.ts` and `setup/shiki.ts`, that every layout has a demo slide with a complete hint block, that the provenance of a local logo file is documented, and that there is no copy of the logo file outside `deck/brand/`.

## Structure

```text
layouts/              layouts of the theme
components/           components such as Agenda, Card, CardGrid, Figure, QuizTime
global/, global-top.vue
                      logo in the corner, footer with chapter and page number
styles/               colours (theme.css), fonts, typography, code, tables
setup/                colours for Mermaid and code, Markdown preprocessing, chapter resources
composables/, utils/  shared logic; .mjs files are also used by the commands in bin/
assets/               fonts with licence texts, logo placeholder
bin/check.mjs         the check
bin/handout.mjs       prints handouts; design in styles/handout.css
deck/                 example deck
  slides.md           title, agenda, imports of the chapters, closing
  chapter/NN-name/    NN-name.md and, if needed, resources/
  worksheets/         demo page for handouts
  brand/              local logo, not in the repository
docs/                 sources and rights, logo provenance, preview picture
scripts/              create the logo locally from the flyer, renew the preview picture
```

## Write slides

The rules for layouts, components and design are in [AUTHORING.md](AUTHORING.md). The most important points:

- A slide starts with `---` and a frontmatter block with `layout:`. The easiest way is to copy the matching demo slide from `deck/slides.md` or `deck/chapter/`.
- Every chapter is a folder `deck/chapter/NN-name/` with `NN-name.md` and, if needed, a folder `resources/`. The chapter file starts with a `section` slide and is included in `deck/slides.md` with `src:`.
- Layouts and components reach files from `resources/` at `/resources/NN-name/file`, for example `<Figure src="/resources/02-processes/order-process.svg" alt="…"></Figure>`. A Markdown image with this path breaks the build.
- The first demo slide of each layout has a hint block at the top with REQUIRED, OPTIONAL, LIMIT and USE. Speaker notes are in the last comment of a slide.

## Print handouts

`hof-handout` turns a Markdown page, for example a worksheet, into an A4 PDF in the look of the slides. Course, semester, language and logo come from the deck. [AUTHORING.md](AUTHORING.md#handouts) describes which Markdown becomes tiles, boxes and boxes to tick; the demo page is `deck/worksheets/order-process.md`.

```bash
npm run handouts
node bin/handout.mjs deck/worksheets/my-page.md deck/worksheets/another-page.md
```

The first command prints the demo page, the second one pages of your own. In another repository, it is `npx hof-handout worksheets/my-page.md`.

| Option | Meaning |
|---|---|
| `--out <folder>` | folder for the PDFs, otherwise `handouts` |
| `--deck <slides.md>` | entry file of the deck; otherwise the command looks for `slides.md`, `deck/slides.md` or `slides/slides.md` from the folder of the page upwards |
| `--executable-path <file>` | an installed Chrome or Chromium from version 131 on instead of the downloaded one |

If there are problems in a page, the command names file and line and prints nothing. The PDFs contain the logo if it exists locally, so do not commit them; `.gitignore` excludes PDF files.

## Use it in another repository

This repository is also the npm package `slidev-theme-hs-hof`. A deck in another repository, for example that of the course, includes it as a dependency. When and how the repository of the course will switch to it is still to be agreed.

**1. Prepare.** If the repository has no `package.json` yet, run `npm init -y` first. Then add the scripts and the approval for the install script of `playwright-chromium`; the approval must be there before the installation, otherwise npm 12 does not download Chromium:

```json
"scripts": {
  "dev": "slidev slides.md --open",
  "prebuild": "npm run check",
  "build": "slidev build slides.md",
  "preexport": "npm run check",
  "export": "slidev export slides.md --output slides.pdf",
  "prepreview": "npm run check",
  "preview": "slidev export slides.md --format png --output .slidev/preview",
  "check": "hof-slides-check slides.md"
},
"allowScripts": {
  "playwright-chromium": true,
  "fsevents": false
}
```

`prebuild`, `preexport` and `prepreview` run the check before every build and export. If the theme is missing, `hof-slides-check` is missing too, and the command stops instead of going on without layouts. The check also reports a wrong theme path in `slides.md`.

With pnpm instead of npm, the approval must be in a file `pnpm-workspace.yaml` next to `package.json` before the installation; `allowScripts` does not apply there:

```yaml
allowBuilds:
  playwright-chromium: true
  fsevents: false
```

Without it, pnpm stops the installation with `ERR_PNPM_IGNORED_BUILDS`. In that case, run `pnpm approve-builds playwright-chromium`; this adds the approval and downloads Chromium. In the commands below, use `pnpm add` instead of `npm install`. Option B was tested with pnpm 12.30.

**2. Install**, in one of two ways:

- **Option A, Git tag.** Installs the theme from a tag of this repository, here `v0.4.0`. The versions are listed under [Releases](https://github.com/Hafflgav/slidev-template-hs-hof/releases):

  ```bash
  npm install -D -E @slidev/cli@54.0.0 @slidev/addon-mermaid@54.0.0 @slidev/export@54.0.0 playwright-chromium@1.66.1 github:Hafflgav/slidev-template-hs-hof#v0.4.0
  ```

  From npm 12 on, Git dependencies are blocked. In that case, append `--allow-git=all` or write `allow-git=all` into the project's `.npmrc`.

- **Option B, package file.** Needs no approval for Git dependencies; tested with npm 10 to 12 and pnpm 12. Run `npm pack` in the template repository; this creates `slidev-theme-hs-hof-<version>.tgz`, for example `slidev-theme-hs-hof-0.4.0.tgz`. Copy this file into the folder `vendor/` of the other repository and install it there, replacing `<version>` with the version in the file name:

  ```bash
  npm install -D -E @slidev/cli@54.0.0 @slidev/addon-mermaid@54.0.0 @slidev/export@54.0.0 playwright-chromium@1.66.1 ./vendor/slidev-theme-hs-hof-<version>.tgz
  ```

  Commit the `.tgz` file as well.

From Slidev 54 on, some features are packages of their own. Keep them on the same version as `@slidev/cli`:

- `@slidev/addon-mermaid` is needed by every deck with this theme, even without a diagram, because the theme sets the Mermaid colours.
- `@slidev/export` is needed for the PDF and PNG export, not for `hof-handout`.
- Formulas, the Monaco editor and others need further packages. `npx slidev migrate slides.md --dry-run` lists what is missing.

The theme also runs with Slidev 53 from 53.1 on. Slidev 53 already contains these features, so leave out the two packages there.

**3. Set up.** The headmatter of `slides.md`:

```yaml
---
theme: ./node_modules/slidev-theme-hs-hof
lang: de
themeConfig:
  course: Name of the course
layout: cover
---
```

The headmatter for an English deck is described in [AUTHORING.md](AUTHORING.md#language).

The path instead of the short name `hs-hof` is deliberate: if the package is missing, Slidev then does not offer to install a package of the same name from the public npm registry, which someone else could have published. The path is relative to `slides.md`. If that file is in a subfolder, for example `slides/slides.md`, the path is `../node_modules/slidev-theme-hs-hof`, and the scripts refer to `slides/slides.md`.

Add a `.gitignore` as well. Do not copy the one of the template, because it excludes `*.tgz`:

```text
node_modules/
dist/
.slidev/
brand/
*-export/
*-export.*
slides*.pdf
handouts/
```

**4. Logo.** Request, download or create it as described in [Set up the logo](#set-up-the-logo) and save it as `brand/logo.svg` next to `slides.md`. The script `scripts/logo-from-flyer.sh` is not part of the package: run it in a clone of this repository and copy the resulting `deck/brand/logo.svg` over. In a CI, `test -z "$(git ls-files '*brand/*')"` detects a logo that was committed anyway, also in a subfolder.

**5. More.**

- Templates: the demo slides are in `node_modules/slidev-theme-hs-hof/deck/`.
- Handouts: copy `node_modules/slidev-theme-hs-hof/deck/worksheets/order-process.md` into a folder `worksheets/` and print it with `npx hof-handout worksheets/order-process.md`, see [Print handouts](#print-handouts).
- Claude Code: write `@node_modules/slidev-theme-hs-hof/AUTHORING.md` into `CLAUDE.md`, and the rules of the installed theme version apply.

**Update.** With option A, change the tag in the command and run it again. With option B, raise the version of the template before every `npm pack`, and never replace a `.tgz` with a different one of the same name. `npm version patch` raises the version; it needs a clean working tree and creates a commit and a tag. Then run `npm install -D -E ./vendor/slidev-theme-hs-hof-<new version>.tgz` in the other repository and delete the old file. In both cases, run `npm run check` and `npm run build` afterwards, and commit `package.json`, the lockfile (`package-lock.json` or `pnpm-lock.yaml`) and, if you use it, `vendor/` together.

## Design

The design follows the university's website, because no public design guideline could be found: white background, black text, Sora for headings, Source Sans 3 for text, angular areas in blue, red, yellow and green without shadows and, as a recurring motif, areas that overlap with multiply. [docs/sources.md](docs/sources.md) lists where each value comes from and what was adapted. As soon as there is an official guideline, the template will be compared with it.

## Troubleshooting

- **Error at the start or warning `EBADENGINE`:** install Node.js 22.22 or newer.
- **The PDF or PNG export or `hof-handout` reports "Executable doesn't exist":** run `npx playwright install chromium` or use an installed Chrome with `--executable-path`.
- **Placeholder instead of the logo:** `brand/logo.svg` is missing in the deck's folder, see [Set up the logo](#set-up-the-logo).
- **The logo does not move:** "Reduce motion" is switched on in the operating system (on Windows, the animation effects are off), or the logo file is not an SVG with the emblem of four colour blocks, see [Animation](#animation).
- **Slidev asks whether it should install `slidev-theme-hs-hof`:** decline. The package is not in the npm registry; repeat the installation above instead.
- **Slidev reports that `@slidev/addon-mermaid` or `@slidev/export` is not installed:** since Slidev 54, both are packages of their own. Install them in the version of `@slidev/cli`, see [Use it in another repository](#use-it-in-another-repository).
- **npm reports `ERESOLVE` when you update Slidev from 53 to 54:** the lockfile still holds the packages of version 53. Delete `node_modules` and the lockfile and install again.
- **`npm audit` reports vulnerabilities:** they come from dependencies of Slidev itself. Do not run `npm audit fix --force`; it downgrades Slidev below the supported version, and the theme no longer starts.
- **"(global)" in Slidev's start message:** normal, because the example deck is in the subfolder `deck/`.
- **`ERR_PNPM_IGNORED_BUILDS` during the installation with pnpm:** the approval in `pnpm-workspace.yaml` is missing, see [Use it in another repository](#use-it-in-another-repository).
- **An icon is missing:** write Lucide classes such as `i-lucide-pencil` in full. UnoCSS does not generate names that are put together from variables. `npm run check` reports names that do not exist in Lucide.

## Licence

Code, configuration and documentation of this repository are under the [MIT licence](LICENSE). It grants no rights to the name, logo, slogan or other marks of Hochschule Hof; the logo is not in the repository anyway, see [docs/sources.md](docs/sources.md). The fonts are under the SIL Open Font License. Parts adopted from third parties and the licences of the fonts and icons are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
