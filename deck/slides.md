---
title: Slidev template for Hochschule Hof
info: Example deck for the Slidev template in the look of Hochschule Hof.
theme: ..
lang: en
htmlAttrs:
  lang: en
transition: fade
themeConfig:
  course: Slidev template for Hochschule Hof
layout: cover
kicker: Example deck
meta: Name of the lecturer · Department · Winter semester 2026/27
---

<!--
REQUIRED: a heading with the title of the course.
OPTIONAL: kicker, a paragraph as the subtitle, meta (lecturer, department, semester), image and imageAlt for a photo in place of the blue area.
LIMIT: title at most two lines, subtitle one line.
USE: always the first slide. The logo comes from brand/logo.svg in the deck's folder; without the file, a placeholder appears. It moves as on the website; logoAnimation: false under themeConfig turns that off.
-->

# Slides for teaching at Hochschule Hof

An example deck with all layouts

<!--
Welcome. This deck shows every layout of the template at least once. The source of the first demo slide of each layout explains what is required and where the limits are.
-->

---
layout: content
---

<!--
REQUIRED: the heading and the Agenda component.
OPTIONAL: nothing else, the chapters come from all section slides automatically.
LIMIT: up to six chapters appear as colour tiles, seven or more as a list.
USE: right after the title slide. A click on a chapter jumps to it.
-->

# Agenda

<Agenda></Agenda>

<!--
Overview of the two chapters. Transition: first the template itself, then an example from teaching.
-->

---
src: ./chapter/01-template/01-template.md
---

---
src: ./chapter/02-processes/02-processes.md
---

---
layout: closing
kicker: Thank you
contactLabel: Contact
---

<!--
REQUIRED: a heading.
OPTIONAL: kicker, a sentence, ::contact:: with contact lines, contactLabel (default "Kontakt").
LIMIT: title at most two lines, at most four contact lines.
USE: always the last slide.
-->

# Questions and feedback

The slides are written as code and kept in the repository of the course.

::contact::

Name of the lecturer

Department · Room

firstname.lastname@hof-university.de

<!--
Closing. Mention office hours and how to get in touch.
-->
