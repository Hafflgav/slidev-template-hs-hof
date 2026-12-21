# Writing slides with the Hochschule Hof theme

These rules apply to every deck that uses `slidev-theme-hs-hof`, for people and coding agents alike. Every rule has a reason; the design follows the website of Hochschule Hof (evidence in the template's `docs/sources.md`).

Paths: the entry file is called `deck/slides.md` in the template and usually `slides.md` in a repository of your own. The demo slides are in `deck/` in the template and in `node_modules/slidev-theme-hs-hof/deck/` in a repository of your own.

## Workflow

1. Copy the matching demo slide and replace the content. The title, agenda and closing are in `slides.md`, the other layouts in `chapter/`. The first demo slide of each layout has a hint block at the top with REQUIRED, OPTIONAL, LIMIT and USE. You can leave it out of your own slides.
2. A deck has one language, usually German. Code, product names and technical terms stay unchanged.
3. Speaker notes are the last comment at the end of the slide. Slidev only uses this comment as the note.
4. Before you finish, `npm run check` and `npm run build` must run without errors. Look at changed slides as PNG: `npm run preview -- --range N` writes them to `.slidev/preview/`.

## Language

Without a setting, a deck is German. An English deck needs two settings in the headmatter of the entry file. With `lang` alone, the browser still treats all slides after the first one as German:

```yaml
lang: en
htmlAttrs:
  lang: en
```

The theme then shows "Source:" instead of "Quelle:" before a source and "Chapter 1" instead of "Kapitel 1" in the agenda and on chapter slides, and the browser hyphenates and reads the text by English rules. In every other language, these labels stay German.

Other defaults stay German even in an English deck and are replaced slide by slide: "Kontakt" with `contactLabel`, and the labels of `goodbad` with `leftLabel`, `rightLabel`, `goodLabel` and `badLabel`.

## Layouts

| Layout | Used for | Required | Optional | Limit |
|---|---|---|---|---|
| `cover` | title slide | `# Title` | `kicker`, subtitle, `meta`, `image` with `imageAlt` | title at most two lines |
| `section` | start of a chapter | `# Title` | paragraph, `kicker`, `color` | title at most three short lines |
| `subsection` | part of a chapter | `# Title` | `kicker`, one sentence | one line |
| `content` | content of all kinds | `# Title` | `kicker`, text, list, code, table, components | five items without nested items, 12 lines of code, 7 table rows |
| `content-image` | text with an image | `# Title`, `image`, `imageAlt` | `kicker`, `side`, `fit`, `source` | four items, one image |
| `compare` | two options | `# Title`, `::left::`, `::right::` | `kicker`, `###` on each side | four items per side |
| `goodbad` | which option is right? | `# Question`, `::left::`, `::right::`, `leftIsGood` | `kicker`, `::legend::`, `leftLabel`, `rightLabel`, `goodLabel`, `badLabel` | reason in one sentence |
| `hero` | key question or key message | `# Question` | one or two sentences, `color`, `side` | four lines in the area |
| `interactive` | exercise, discussion, vote | `# Task` | `kicker`, `icon`, `color`, one or two sentences | one task |
| `mermaid` | diagram from text | `# Title`, one `mermaid` block | `kicker`, `::caption::` | about ten nodes |
| `diagram` | exported diagram | `# Title`, `diagram`, `diagramAlt` | `kicker`, `source`, `::caption::` | one diagram |
| `closing` | last slide | `# Title` | `kicker`, sentence, `::contact::`, `contactLabel` | title at most two lines, four contact lines |

Slides without a `layout` look like `content`. `color` accepts `yellow`, `green`, `red` and `blue`; the theme sets the matching text colour itself. `section` changes the colour from chapter to chapter automatically, and the agenda uses the same colours. In `goodbad`, alternate `leftIsGood` from slide to slide, so that the answer is not always on the same side.

Separate the contact lines on the closing slide with blank lines, otherwise they run into one line:

```md
::contact::

Name of the lecturer

Department · Room

firstname.lastname@hof-university.de
```

## Components

```md
<Agenda></Agenda>

<CardGrid cols="3">
<Card title="Title" icon="i-lucide-download">Text with `code` and **emphasis**.</Card>
</CardGrid>

<Figure src="/resources/01-chapter/image.svg" alt="What the image shows" caption="Caption" source="Source"></Figure>

<SplitView ratio="1/2">
<template #visual>
<Figure src="/resources/01-chapter/image.svg" alt="What the image shows"></Figure>
</template>

- Explanation

</SplitView>

<StepList>
<Step label="Record">Take the order.</Step>
<Step label="Check">Clarify the availability.</Step>
</StepList>
```

- `Agenda` belongs on a `content` slide. It reads the chapters from all `section` slides and shows up to six as colour tiles, seven or more as a list.
- `Card` has `color` with `soft` (default, light grey), `yellow`, `green`, `red` or `blue`. Without `flush`, cards have gaps. `CardGrid flush` puts them side by side without gaps, like the tiles on the website, and is meant for coloured cards.
- `Figure` shows an image at most 300 px high. `height="250px"` changes that; a number without a unit counts as px. Large images belong in the layouts `content-image` or `diagram`.
- Write components with a closing tag. `Card` and `Step` may be on a single line; inline Markdown in them still works as long as the component is alone on its line and indented by at most three spaces. In other components, separate Markdown from the tag with blank lines.

### Quiz slide

`QuizTime` announces a live quiz, for example a Kahoot at the end of a chapter. The component stands alone on a `content` slide. There is no `# Title`, because `name` is the heading:

```md
<QuizTime name="BPMN basics" questions="5" join="https://kahoot.it"></QuizTime>
```

| Option | Required | Meaning |
|---|---|---|
| `name` | yes | name of the quiz, at most two lines |
| `questions` | yes | number of questions, also sets the number of cards |
| `join` | no | page where the participants join. The slide shows it without `https://` for typing it in, so choose a short address |
| `href` | no | page where the lecturer starts the quiz. The start button only appears with it |

- The animation plays every time the slide opens, without a click. The overview, exports and devices with the setting "Reduce motion" show the end state right away.
- The fixed texts such as "Mitmachen auf" are German. In an English deck they are in English as soon as the headmatter contains `htmlAttrs: { lang: en }`.

## Design

- **Colours** only come from layouts and `color` options. No colour values, no colour classes and no raw HTML in slides. This keeps all combinations readable: black on yellow, green and red, white on blue.
- **`class` and `style`** only for spacing and size, for example `<Card class="mt-4">`.
- **Never make text smaller** to fit in more content. Shorten it, split it across two slides or use `<v-clicks>`. Body text is set at 18 px for projection.
- **At most five items** per list and no nested items, at most four in `compare`, `content-image` and `goodbad`.
- **Code** with at most twelve lines and 80 characters per line, about 40 in a column of `compare`, `content-image` and `goodbad`.
- **Long German compounds** in titles need `&shy;` where the words join, for example `Geschäftsprozess&shy;modellierung`. Otherwise the browser breaks them by syllable. Only about twelve characters fit on a line in the square of the chapter slide (`section`); the browser breaks longer parts by syllable there anyway, so choose short words.
- **Images** need an alternative text (`alt`, `imageAlt`, `diagramAlt`), purely decorative ones an empty one. Third-party images need a source (`source`) and the right to use them.
- **Diagrams** must still be readable in the PNG: labels of about 14 px or more on the slide. Wide diagrams get a slide of their own with the layout `diagram`. Pie charts have at most four slices, because the theme only has four colours for them. Exports from tools keep the font of the tool, usually Arial.
- **Your own SVG graphics** do not load the fonts of the slide when they are used as images. Convert labels to paths before the export or, like the graphics in the template, use Arial.
- **Icons** come from Lucide and are written as a full class, for example `i-lucide-pencil`. `npm run check` reports names that do not exist.
- **Logo:** never change, recolour or redraw it. The theme places it itself and only on white. On title and closing slides it moves as on the website; `logoAnimation: false` under `themeConfig` turns that off.

## Files and paths

- A chapter is a folder `chapter/NN-name/` with `NN-name.md` and, if needed, `resources/`. The file starts with a `section` slide and is included in the entry file with `src: ./chapter/NN-name/NN-name.md`.
- Include images from `resources/` with `<Figure src="/resources/NN-name/file" alt="…"></Figure>` or the layout options `image` and `diagram`. A Markdown image with `/resources/…` breaks the build; `npm run check` reports that beforehand, as well as paths that do not exist.
- Diagrams: simple flows as a `mermaid` block, BPMN and other notations as an SVG export from the tool (Camunda Modeler, bpmn.io) with the layout `diagram`.

## Do not

- Commit the university's logo as long as there is no approval.
- Invent colours or take them from other sources.
- Publish (`npm publish`), remove `private` or set or change a licence without asking.
