# Sources, rights and assumptions

As of 21 December 2026. This document records where the design, the logo and the fonts of the template come from, what is known about the rights to use them, which assumptions were made and what is still open. It is not legal advice. The university has not been contacted yet.

## Summary

- The template is **unofficial**. Hochschule Hof (Hof University of Applied Sciences) has neither commissioned nor approved it.
- No public design guideline of the university could be found. The design therefore follows the **website www.hof-university.de**, measured from its stylesheet and rendering.
- The **logo is not in the repository**. No permission to pass on the logo file in a public repository was found. The theme shows a logo stored locally, otherwise a placeholder. On title and closing slides, it moves the emblem like the website does.
- Code, configuration and documentation are under the **MIT licence** (`LICENSE`). The name, logo, slogan and other marks of the university are excluded.
- The fonts Sora and Source Sans 3 are under the SIL Open Font License 1.1 and are included in the theme.
- Parts of the theme mechanics and of the check rules were taken from the Miragon Slidev Deck Template and the Miragon Brand Toolbox (MIT licence, see `THIRD_PARTY_NOTICES.md`). None of their design was adopted.

## 1. Design

### Basis

Measured on 8 November 2026 in the browser at 1440 × 900 pixels, each with computed styles, screenshots and the downloaded stylesheet of the website:

- home page in German and English, the pages Hochschule (the university) and Studium (studying), the degree programme Informatik B.Sc., the Department for Computer Science, the newsroom and the event calendar
- as a cross-check: research and transfer, international, the Business Department, the library
- the university's article about its new visual identity in its magazine campuls of 15 March 2021

All addresses are in the list of sources at the end.

### Colours

| Token in `styles/theme.css` | Value | Role on the website | Use in the template |
|---|---|---|---|
| `--hof-black` | `#000000` | text and headings (`--bs-primary`) | text |
| `--hof-white` | `#FFFFFF` | page background | slide background, text on blue |
| `--hof-soft` | `#F0F5F8` | light sections and cards (`--bs-light`) | cards, panels, code |
| `--hof-blue` | `#2962FA` | tiles, calendar (`--bs-blue`) | coloured area with white text |
| `--hof-red` | `#EE0D1E` | tiles, square in the header image (`--bs-red`) | coloured area with black text, motif |
| `--hof-yellow` | `#FECE00` | tiles, contact boxes (`--bs-yellow`) | coloured area with black text |
| `--hof-green` | `#0BDA7D` | tiles, bar in the header image (`--bs-green`) | coloured area with black text, motif |
| `--hof-ink-rule` | `#575757` | line above the footer | table rules, muted text (adaptation) |

Derived, not from the website: code blocks show syntax only in black, `#575757` and blue, with bold and italic as an additional distinction (`setup/shiki.ts`). Inline code on coloured areas gets a background that is shaded away from the text colour (`--hof-code-bg` in `styles/theme.css`).

Deliberately not adopted: the colours of the cookie banner (`#00405A` and a link blue, both from the service provider), the Bootstrap state colours from the stylesheet, the pure blue `#0000FF` of some slider arrows and the colours of the magazine campuls, which has its own visual identity.

### Contrast

Calculated according to WCAG 2.2. The template only uses pairs that reach 4.5:1.

| Text | Background | Ratio |
|---|---|---|
| Black | White | 21.00 |
| Black | `#F0F5F8` | 19.12 |
| Black | Yellow | 14.04 |
| Black | Green | 11.34 |
| `#575757` | White | 7.23 |
| White | Blue | 4.97 |
| Black | Red | 4.71 |
| `#575757` | `#F0F5F8` (comments, strings in code) | 6.58 |
| Blue | `#F0F5F8` (keywords in code) | 4.53 |
| Black | Yellow, shaded `#E0B500` (inline code) | 10.78 |
| Black | Green, shaded `#0AC06E` (inline code) | 8.78 |
| White | Blue, shaded `#2353D4` (inline code) | 6.44 |
| Black | Red, lightened `#F13140` (inline code) | 5.25 |
| White | Black (tag of an open point on handouts) | 21.00 |

Avoided are white on red (4.46), black on blue (4.22), and yellow and green as text colours (below 2:1). Text never stands on overlapping areas.

Grey secondary text (`#575757`, for example image credits) only reaches 3.90 on green, 1.62 on red and 1.45 on blue. On all strong colours, including yellow, it therefore takes the text colour of the area (`styles/theme.css`).

### Type and shapes

| Element | Website | Template |
|---|---|---|
| Headings | Sora 400, hierarchy through size; exceptions: Sora 700 on blue text areas, Source Sans Pro 600 for box titles and names | Sora 400 |
| Body text | Source Sans Pro 400, 18/27 px | Source Sans 3 400, 18/27 px on content slides and in cards; smaller are the meta line of the title slide (16/24), tables (16/24), captions (13 to 16 px), code (15/23), the chapter number in the agenda (15/21), the verdict in `goodbad` (Sora 15/24) and the footer (12 px) |
| Kicker | Source Sans Pro, capitals, as large as the body text | same |
| Links | semi-bold, black, arrow after the text | same, arrow as SVG: Sora does not contain it, and this way it looks the same everywhere |
| Areas | angular, without shadow or gradient | same |
| Motif | coloured areas overlap with multiply; red on green gives almost black | same, on title and closing slides |
| Diagrams | no counterpart | Mermaid flat without shadow or gradient, pie charts with at most four slices in yellow, green, red and `#F0F5F8` with black text; the demo's own SVG graphics in Arial, because an SVG used as an image does not load the fonts of the slide |

The sizes are converted from a page width of 1440 px to the slide width of 980 px (factor about 0.68). Body text deliberately stays large at 18 px, because slides are projected.

### Layouts and their models

| Layout | Model on the website | Adaptation |
|---|---|---|
| `cover` | header with text on the left, photo on the right, green bar and red square (pages Hochschule, Studium and the departments) | without a photo, a blue area in its place |
| `section` | square question tiles on the page Studium (title in Sora 32 px); colour order of the tiles on the home page | kicker "Chapter N" |
| `subsection` | light, full-width bands in `#F0F5F8` | none |
| `content` | text pages: black on white, kicker, links with an arrow | none |
| `content-image` | columns of text and images | none |
| `compare`, cards | event cards in `#F0F5F8` with gaps | none |
| `CardGrid flush` | colour tiles without gaps, "Dafür steht die Hochschule Hof" ("Hof University stands for") | none |
| Agenda | the same tiles, small line above the title as in the tiles | chapter number in the small line |
| `hero` | question tiles on the page Studium and colour blocks across two thirds of the width on degree programme pages | size and alignment |
| `goodbad` | like `compare` | verdict as a green or red area |
| `closing` | like `cover`; yellow contact area after the contact card on the page of the Department for Computer Science | contact area in place of the photo |
| `interactive`, `mermaid`, `diagram` | no counterpart | designed from the tokens |
| Quiz slide (`QuizTime`) | flush colour tiles for the answer fields and the podium, otherwise no counterpart | rotated cards and animation; shapes and colours of the answer fields as in Kahoot; only yellow and blue on the podium, because green and red stand for the verdict in `goodbad`; start button as a square-cornered area |
| Logo in the corner, footer with page number | no counterpart (slide elements) | adaptation |

Not adopted are the header, the menu, the search, footer links, social media icons, accordions, sliders, pill buttons and campaign graphics.

### Handouts

The website has no counterpart for printed pages, and no printed matter of the university was measured. The design of the handouts (`styles/handout.css`, 28 December 2026) is therefore derived from the slides, with sizes for A4. Colours and fonts are the same.

| Element | Model | Value in print |
|---|---|---|
| Page | none | A4, text margins of 20 mm at the sides, 17 mm at the top from page 2 on and 19 mm at the bottom |
| Title block | `cover` | motif in the proportions of the title slide (1 px = 0.14 mm), the blue area runs to the edge of the paper; logo 33 mm wide, title Sora 23/29 pt, kicker 9.5/13 pt in capitals |
| Text | content slides | Source Sans 3 in 10.5/15 pt, because pages are read and not projected |
| Headings | none | Sora 14.5/19 pt with a square of 4.6 mm in the margin, in the order of the chapter colours |
| Colour tiles | `CardGrid flush` | order yellow, green, blue, red. Red comes last, unlike on the home page, because black on red is the weakest pair and hard to read in a black-and-white print |
| Tables | `styles/table.css` | 9.5/13 pt, header Sora 8.8/13 pt, rules 0.2 mm |
| Notes and open points | light cards; yellow contact area of `closing` | open points with a tag in white on black, Sora 8.5/15 pt |
| Boxes to tick | none | 3.7 mm, black line of 0.3 mm |
| Footer | footer of the slides | 8.5/12 pt, course and title on the left, page number on the right |

## 2. Comparison with official guidelines

No public design guideline, logo package or presentation template could be found. The search covered the website's own search, the sitemap, about 700 pages of the university's domains, the full text of about 600 PDF documents, the Internet Archive and general search engines.

There are signs of internal material:

- The agency think moto states that it developed the corporate design, the logo system and a brand manual for the university and documented the use of the design elements in a style guide.
- A public document of the university carries the note "Corporate Design angepasst: 26.02.2023" ("corporate design adapted") in its footer.
- In the Internet Archive, an image with the file name `HH_PowerPoint_Mastervorlage…` appears in 2022. So there was an internal PowerPoint template.

Areas behind a login (intranet, Moodle, Nextcloud, the website's login) were not opened. **The comparison with a guideline is therefore still pending** (open points 2 and 3).

## 3. Logo

### Where it was found

| Source | Form | Remark |
|---|---|---|
| Header of the website: `logo-de.gif`, `logo-en.gif` | GIF, 690 × 388, animated (56 frames) | the only logo file embedded in the pages, too coarse for slides; model for the animation |
| Favicons of the website | emblem only, as raster and as vector | |
| Flyers of the communications team (InDesign PDFs, 2026) | vector | usable as a local file through `scripts/logo-from-flyer.sh` |
| University agreement (Hochschulvertrag, PDF) | raster, 3322 × 1500 | muted colour version |
| Official SVG with clear space, formerly on a subdomain | vector | no longer available today, only as a copy in the Internet Archive (June 2023) |
| Negative version with a white wordmark | raster | only as a copy in the Internet Archive (July 2025) |
| Wikimedia Commons, `File:Logo_Hochschule_Hof.svg` | vector with clear space | stated as CC BY-SA 4.0, uploaded in March 2021 by an account "HAW Hof" whose affiliation is not proven. The local file since 21 December 2026 |

### File in use

The local file `deck/brand/logo.svg` is the unmodified SVG file from Wikimedia Commons. Its margin on the left, top and bottom is one emblem width, as in the earlier official SVG.

A second option is the vector logo from page 1 of the flyer "Kommunikationsdesign" (October 2026), which is linked on the page of the degree programme. The 49 paths were read with `pdftocairo -svg` and copied byte for byte into an SVG file of their own, without redrawing anything. `scripts/logo-from-flyer.sh` repeats this and verifies the checksums.

The source, checksums and retrieval date of both files are in `docs/logo-provenance.json`, and `npm run check` compares a local file with them. The university does not provide either of them as its logo. They should be replaced with an approved file as soon as there is one.

### Colour versions, clear space, minimum size

- The PDFs contain two colour versions: screen colours (`#2962FA`, `#FECE00`, `#0BDA7D`, `#FF3E50`) and a muted colour version (`#0069B4`, `#FFDD00`, `#45AE54`, `#E7343F`), the latter in print PDFs among others. Which one is binding has not been published. The template uses the screen colours of the website.
- Clear space: the earlier official SVG has a margin of exactly one emblem width on the left, top and bottom. The template keeps this distance. No written rule for it was found (assumption).
- Minimum size: not known. The template shows the logo 92 px wide on content slides and 170 px wide on title and closing slides, at a slide width of 980 px. On handouts it is 33 mm wide; the emblem, and with it the clear space, then measures 6.9 mm.
- The logo only stands on white. An approved version for coloured or dark areas is missing.

### Animation

The logo in the header of the website is animated. The university describes this in campuls of 15 March 2021: "Im animierten Hochschullogo verändern sich die Größenverhältnisse der Farben dynamisch." ("In the animated university logo, the proportions of the colours change dynamically.") Measured on 21 December 2026 from the 56 frames of `logo-de.gif` (100 ms each, one loop takes 5.6 s):

- The wordmark and the black square stand still. In both columns of the emblem, the two colour blocks swap places, on the left in each of the four moves, on the right in every second one. On the left, they also swap their heights in every second move.
- A move takes 1.4 s, about 0.6 s of it motion and 0.8 s rest. The motion corresponds to `cubic-bezier(.3, 0, .1, 1)`; the mean deviation from the measured positions is just over 1% of the distance.

The template adopts the sequence, timing and easing (`utils/logo.mjs`). It reads shapes and colours from the local logo file at runtime; the repository contains none of them. Differences:

- The loop starts at rest, so that the slide shows the original first.
- The logo only moves on title and closing slides. In the corner of content slides it stands still, because constant motion next to the text is distracting.
- Exports, the overview and devices with the setting "Reduce motion" show the logo without motion.

### Implementation in the template

- `components/HofLogo.vue` shows `brand/logo.svg` (also `.png` or `.webp`) from the deck's folder. Without the file, a dashed placeholder appears.
- `utils/logo.mjs` recognises the emblem by two columns of two flush blocks each. It then crops the empty margin of the SVG file, because the layouts keep the clear space themselves, and creates the moving version. The file itself stays unchanged, and any other file appears as it is.
- `bin/handout.mjs` puts the same file, cropped in the same way, into the PDF of a handout, and without the file the placeholder.
- `.gitignore` excludes the folder `deck/brand/`, all PDF files and PNG exports; this alone prevents them from being committed. `npm run check` finds copies of the logo file outside `deck/brand/`, locally before the commit and in the CI. The CI reports committed files from `deck/brand/`, PDF files and exports only after the push.
- The npm package contains no logo, because `deck/brand` is not listed in `files`.
- `docs/preview.png` shows the placeholder. `npm run preview:image` moves `deck/brand/` to `.slidev/` while it captures the slides and puts the folder back afterwards.
- A built deck (`npm run build`), a PDF export and a printed handout contain the logo if it exists locally. Anyone who makes a build public, for example on GitHub Pages, also publishes the logo.

## 4. Rights of use

This is what was found:

- The website's legal notice (Impressum) says nothing about copyright, rights of use, trade marks or the logo. According to it, the president is authorised to represent the university.
- The legal notices of the magazine campuls and of the degree programme site hofdesigner require written consent for copying and distribution beyond the limits of copyright law. This applies to their content and does not mention the logo.
- A press release of December 2025 allows the editorial use of a press photo. This does not concern the logo.
- Wikimedia Commons states CC BY-SA 4.0 for the file used locally. The licence requires naming the author, the licence and any changes, and passing on adapted versions under the same licence. It does not cover trade mark rights (section 2(b)(2)). Whether the university uploaded the file itself is not proven.
- The GitHub terms of service make the person who uploads third-party content responsible for it. Forks remain even if the file is deleted later.

For the three cases, this means:

| Case | Allowed | Forbidden | Status |
|---|---|---|---|
| Show the logo on slides and handouts in teaching | no statement | no statement | open |
| Pass on the logo file in a public GitHub repository | no statement | no statement | open, therefore not committed |
| Put a repository with the logo under an open source licence | no statement | no statement | open; the repository is under the MIT licence without the logo |

The contact is the university's communications team (marketing and design). The press releases name `pressestelle@hof-university.de` as the contact.

The template does not use the slogan "Unfold your career". The university writes it in different ways ("Unfold your career", "unfold your career", "unfoldyourcareer"), and no terms have been published. A spot check in the EU trade mark register found no entries; the German register was not checked.

## 5. Fonts

| Font | Licence | Rights holder | Files in the theme |
|---|---|---|---|
| Sora | SIL OFL 1.1 | © 2019 The Sora Project Authors | variable WOFF2 (latin, latin-ext) from `@fontsource-variable/sora` 5.3.0, licence text `assets/fonts/OFL-Sora.txt` |
| Source Sans 3 | SIL OFL 1.1, reserved name "Source" | © 2010–2024 Adobe | unmodified variable WOFF2 (upright and italic) from `adobe-fonts/source-sans`, licence text `assets/fonts/OFL-SourceSans3.md` |

Under the OFL, subsets of a font count as modified and must not carry the reserved name "Source". This is why the complete original files are included.

The website uses "Source Sans Pro" in version 18. Source Sans 3 is the successor of the same font family (assumption: equivalent for slides). Slidev does not load any web fonts (`fonts.provider: none`). The build contains no reference to Google Fonts, and slides work without the internet.

## 6. Assumptions

1. As long as there is no guideline, the website is the decisive source for the design.
2. The screen colours of the website apply, not the muted colour version.
3. Coloured areas use the website's CSS red `#EE0D1E`. The lighter red `#FF3E50` only appears in the logo itself.
4. The clear space of the logo is one emblem width.
5. Source Sans 3 replaces Source Sans Pro.
6. The logo in the corner, the footer with the page number and the layouts `interactive`, `mermaid` and `diagram` are slide elements without a model on the website.
7. The emblem may move on slides the way it does on the website, because the university shows its logo like this itself.
8. Syntax colours, the shading of inline code on coloured areas and the colours of Mermaid diagrams are derived from the university's colours.
9. Handouts may look like the slides, because there is no known rule for printed pages.

## 7. Open points

1. **Get approval for the logo.** Clarify in writing with the university's communications team whether the logo may be (a) shown on slides and handouts, (b) passed on as a file in a public repository, (c) kept in a repository under an open source licence and (d) animated on slides as on the website. The answer must show who decides for the university.
2. **Request the style guide and the presentation template** and compare the template with them: logo versions, clear space, minimum size, binding colours, fonts, printed pages.
3. **Request approved logo files:** SVG or EPS with clear space, a version for dark and coloured areas, the binding colour version, if applicable the English wordmark.
4. **Licence of the repository:** done on 10 November 2026. Code, configuration and documentation are under the MIT licence (`LICENSE`). The name, logo, slogan and other marks of the university are excluded, and the fonts stay under the OFL.
5. **Clarify the slogan** if it is to appear on slides.
6. **Trade mark check** in the German register, if needed.
7. **Labelling:** the template stays marked as unofficial until the university agrees.
8. **Agree on the integration into the repository of the course:** timing, integration through a Git tag or a package file, Node and Slidev version.
9. **BPMN live on slides** (token simulation): add it through `slidev-addon-diagram-js` if needed; until then, BPMN as an SVG export with the layout `diagram`.
10. **Clarify the npm package name.** The package `slidev-theme-hs-hof` is not published, and a third party could take the name in the npm registry. This is why the guide includes the theme through a path. Decide whether to reserve the name or an npm scope of your own.

## List of sources

Retrieved on 8 and 9 November 2026, the animated logo and the file from Wikimedia Commons on 21 December 2026.

- Website: https://www.hof-university.de/ and https://www.hof-university.com/
- Pages measured: https://www.hof-university.de/hochschule.html, https://www.hof-university.de/studium.html, https://www.hof-university.de/studium/studiengaenge-und-weiterbildungs-programme/studiengaenge/informatik-bsc.html, https://www.hof-university.de/ueber-die-hochschule/fakultaeten/informatik.html, https://www.hof-university.de/hochschule/aktuelles/newsroom.html, https://www.hof-university.de/hochschule/aktuelles/veranstaltungen.html, https://www.hof-university.de/forschung-transfer.html, https://www.hof-university.de/international.html, https://www.hof-university.de/ueber-die-hochschule/fakultaeten/wirtschaftswissenschaften.html, https://www.hof-university.de/studium/services-fuer-studierende/bibliothek.html
- Stylesheet: https://www.hof-university.de/typo3temp/assets/compressed/merged-0149f841c63f7ee4420ae869ec8cef9d-827ed00de0c97220b3e0483c1807583d.css
- New visual identity (campuls, 15 March 2021): https://campuls.hof-university.de/aktuelles/neues-corporate-design-wird-stueck-fuer-stueck-umgesetzt/
- Agency think moto: https://thinkmoto.de/case/hochschule-hof/
- Legal notices: https://www.hof-university.de/impressum.html, https://campuls.hof-university.de/impressum, https://hofdesigner.hof-university.de/impressum.html
- Newsroom and communications team: https://www.hof-university.de/hochschule/aktuelles/newsroom.html
- Press release with the press contact: https://www.hof-university.de/fileadmin/user_upload/hochschulkommunikation/pressemitteilungen/14102026_Verwaltungsinformatik_fin.pdf
- Press release with the image rights for a photo (December 2025): https://www.hof-university.de/fileadmin/user_upload/hochschulkommunikation/pressemitteilungen/25-12-19_PM-HfoeD-HAW_-_Modernisierungsschub_Verwaltungsinformatik_fin.pdf
- Document with the note "Corporate Design angepasst: 26.02.2023" in its footer: https://www.hof-university.de/fileadmin/user_upload/sonderbeauftragte/Handlungsleitfaden_Umgang_mit_sexueller_Belaestigung.pdf
- Brand building and slogan (campuls, 13 October 2026): https://campuls.hof-university.de/aktuelles/markenbildung-eine-hochschule-muss-zeigen-wofuer-sie-steht/
- Flyer with the vector logo: https://www.hof-university.de/fileadmin/user_upload/hochschulkommunikation/2026-10_flyer_a5_kommunikationsdesign_digital.pdf, linked on https://www.hof-university.de/studium/studiengaenge-und-weiterbildungs-programme/studiengaenge/kommunikationsdesign-ba.html
- University agreement with the logo as raster: https://www.hof-university.de/fileadmin/user_upload/hochschulkommunikation/HaW-Hof_unterzeichnete_Version.pdf
- Earlier official SVG (archive copy): https://web.archive.org/web/20230611170427id_/https://inwa.hof-university.de/wp-content/uploads/2023/04/Logo-RGB_HG-Weiss_Hochschule-Hof-mit-Subline-und-Schutzraum.svg
- Negative version (archive copy): https://web.archive.org/web/20250706183631id_/https://sso.hof-university.de/idp/images/Logo_Hochschule_Hof_weiss.png
- PowerPoint template: entry in the Internet Archive of 31 May 2022, the file name starts with `csm_HH_PowerPoint_Mastervorlage_100122_Vorlesungs_Mastervorlage_3_`, search at https://web.archive.org/
- Animated logo of the website: https://www.hof-university.de/_assets/16b51e6a515d27e786f8a220dbd1498c/Images/Logo/logo-de.gif
- Wikimedia Commons: https://commons.wikimedia.org/wiki/File:Logo_Hochschule_Hof.svg, licence https://creativecommons.org/licenses/by-sa/4.0/legalcode
- GitHub terms of service: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
- EU trade mark register (spot check): https://euipo.europa.eu/eSearch/
- Sora: https://github.com/sora-xor/sora-font, licence https://raw.githubusercontent.com/google/fonts/main/ofl/sora/OFL.txt
- Source Sans 3: https://github.com/adobe-fonts/source-sans, licence https://raw.githubusercontent.com/adobe-fonts/source-sans/release/LICENSE.md
- OFL FAQ: https://openfontlicense.org/documents/OFL-FAQ.txt
- Lucide: https://github.com/lucide-icons/lucide/blob/main/LICENSE
- Technical and structural reference: https://github.com/Miragon/slidev-deck-template (commit `bd986f3`)
- Model for the card stack of the quiz slide, retrieved on 21 December 2026: https://github.com/Miragon/brand-toolbox/blob/6e63bac063cfa59b60a08635993286e35ae30fa1/kits/slidev/packages/toolkit/components/QuizTime.vue
