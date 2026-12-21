---
layout: section
---

<!--
REQUIRED: a heading. It appears in the coloured area, in the agenda and in the footer.
OPTIONAL: a short paragraph or up to three items; kicker (default "Chapter N", in German decks "Kapitel N"); color (yellow, green, red, blue), otherwise the colour changes automatically.
LIMIT: title at most three short lines in the area.
USE: opens every chapter. Every chapter file starts with this slide.
-->

# The template

Structure, workflow and building blocks

<!--
First chapter: what the template can do and how to work with it.
-->

---
layout: content
kicker: The template
---

<!--
REQUIRED: a heading.
OPTIONAL: kicker, paragraphs, a list, a code block, a table, components such as CardGrid, Card, SplitView, Figure and StepList.
LIMIT: at most five items without nested items, title at most two lines. Better a second slide than smaller text.
USE: the standard layout for content. Slides without a layout look exactly the same.
-->

# What the template includes

- Layouts for titles, chapters, content, comparisons, exercises and diagrams
- Colours, fonts and shapes based on the website of Hochschule Hof
- Fonts in the package, so that slides also work without the internet
- A check for layouts, colours and alt texts

[Website of Hochschule Hof](https://www.hof-university.de)

<!--
The design follows the website, because no public design guideline could be found. Details are in docs/sources.md.
-->

---
layout: subsection
kicker: The template
---

<!--
REQUIRED: a heading.
OPTIONAL: kicker, one sentence below it.
LIMIT: title one line, at most one sentence.
USE: structures a long chapter. It does not count as a chapter of its own in the agenda.
-->

# Building blocks at a glance

Cards, code and tables on content slides

<!--
Subsection. Transition: three building blocks that appear on almost every content slide.
-->

---
layout: content
kicker: Building blocks
---

# Three steps to your first slide

<CardGrid cols="3" flush>
<Card title="Install" color="yellow" icon="i-lucide-download">`npm ci`, then `npm run dev` for the preview.</Card>
<Card title="Write" color="green" icon="i-lucide-pencil">Copy the matching demo slide and replace the content.</Card>
<Card title="Build" color="red" icon="i-lucide-hammer">`npm run build` creates a static website.</Card>
</CardGrid>

<!--
With flush, coloured cards stand side by side without gaps, like the tiles on the university's home page. Without color and without flush, they are light grey and have gaps.
-->

---
layout: content
kicker: Building blocks
---

# A slide in source code

```md
---
layout: content
kicker: Basics
---

# Title of the slide

- First item
- Second item
```

<!--
Every slide starts with three dashes and a frontmatter block. The layout determines the look, the content is plain Markdown.
-->

---
layout: content
kicker: Building blocks
---

# The most important layouts

| Layout | Used for | Limit |
|---|---|---|
| `cover` | Title slide | Title of at most two lines |
| `section` | Start of a chapter | Title of at most three short lines |
| `content` | Content of all kinds | At most five items |
| `content-image` | Text with an image | One image, four items |
| `compare` | Two options | Four items per side |
| `interactive` | Exercise or question | One task |
| `closing` | Last slide | Four contact lines |

<!--
The full list with all options is in AUTHORING.md. Transition: what does this look like in a real teaching unit?
-->
