---
theme: hs-hof
layout: cover
---

# Rule violations

---
layout: content
class: bg-red-500 text-white
---

# Class in the frontmatter

<Card class="text-red hover:text-red-500 !text-white c-red-500 bg-red-500/50 mt-4">Text.</Card>

<Card color="orange" title="Wrong colour">Text.</Card>

<Crad title="Typo">Text.</Crad>

<img
  src="/resources/01-p/image.svg">

<Figure
  src="/resources/01-p/missing.svg"></Figure>

<div style="color: red">Text</div>

```mermaid
flowchart LR
  A --> B
  style A fill:#ff0000,color:#ffffff
```

- 1
- 2
- 3
- 4
- 5
- 6
  - Nested item

---
layout: content
---

# More colour forms and icons

<Card class="text-red-5 text-violet6 color-#ff0000 mt-4">Text.</Card>

<Card title="A -> B" class="text-blue">Text.</Card>

[Red]{.text-red-500} and [Blue]{style="color: blue"}

<Card title="Typo in the icon" icon="i-lucide-pencl">Text.</Card>

<Card title="Icon without prefix" icon="pencil">Text.</Card>

<card title="kebab without prefix" icon="pencil">Text.</card>

<card title="kebab orange" color="orange">Text.</card>

``` mermaid
flowchart LR
  A --> B
  style B fill:#00ff00
```

---
layout: interactive
icon: i-lucide-does-not-exist
---

# Unknown icon

---
layout: hero
color: orange
---

# Unknown colour?

---
layout: content-image
image: /resources/01-images/image.png
imageAlt: Typo in the chapter
---

# Wrong image path

---
src: ./chapter/01-p/01-p.md
layout: contnet
---
