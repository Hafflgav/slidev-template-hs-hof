---
layout: section
---

# Example: modelling processes

What a teaching unit with the template can look like

<!--
Second chapter: a short teaching unit as an example for the remaining layouts.
-->

---
layout: hero
---

<!--
REQUIRED: a heading, ideally a question that the following slides answer.
OPTIONAL: one or two sentences next to it; color (blue, yellow, green, red); side (left, right).
LIMIT: question at most four lines in the area, no list.
USE: key question or key message. Several per deck are fine.
-->

# What makes a good process model?

A good model answers one question for one specific audience. The next slides show how to recognise it.

<!--
Put the question to the group, collect a few answers, then resolve it.
-->

---
layout: mermaid
kicker: Modelling processes
---

<!--
REQUIRED: a heading and a mermaid code block.
OPTIONAL: kicker, ::caption:: with one sentence.
LIMIT: one diagram with at most about ten nodes.
USE: flows, sequences and states that are written as text.
-->

# An order process as a flowchart

```mermaid
flowchart LR
  A([Order received]) --> B[Check order]
  B --> C{Goods available?}
  C -- yes --> D[Ship goods]
  C -- no --> E[Inform customer]
  D --> F([Order shipped])
  E --> G([Customer informed])
```

::caption::

Mermaid creates the diagram from text, which works well for simple flows.

<!--
The flow as text: quick to write and easy to change, but without BPMN notation.
-->

---
layout: diagram
kicker: Modelling processes
diagram: /resources/02-processes/order-process.svg
diagramAlt: BPMN diagram of the order process with a start event, three tasks, an exclusive gateway and two end events
source: own illustration
---

<!--
REQUIRED: a heading, diagram (path to the file) and diagramAlt.
OPTIONAL: kicker, source (credit), ::caption:: with one sentence.
LIMIT: one diagram, a short caption.
USE: SVG or PNG export from a modelling tool, for example BPMN from the Camunda Modeler or bpmn.io. The file is in the chapter's resources folder.
-->

# The same process in BPMN

::caption::

Exported diagrams are in the resources folder of the chapter.

<!--
The same flow in BPMN notation: start event, tasks, exclusive gateway, end events.
-->

---
layout: content
kicker: Modelling processes
---

# The process step by step

<SplitView ratio="1/2">
<template #visual>
<Figure src="/resources/02-processes/steps.svg" alt="Three steps from top to bottom: check, decide, complete" source="own illustration"></Figure>
</template>

<StepList>
<Step label="Check">The order is checked for completeness.</Step>
<Step label="Decide">The gateway asks whether the goods are **available**.</Step>
<Step label="Complete">Ship the goods or inform the customer.</Step>
</StepList>

</SplitView>

<!--
SplitView puts a graphic next to an explanation, StepList numbers the steps. Graphics next to text need large labels, because they are scaled down.
-->

---
layout: content-image
kicker: Modelling processes
image: /resources/02-processes/three-questions.svg
imageAlt: Three overlapping squares in yellow, green and blue, labelled audience, question and level of detail
fit: contain
source: own illustration
---

<!--
REQUIRED: a heading, image and imageAlt (purely decorative: imageAlt: "").
OPTIONAL: kicker, side (left, right), fit (cover, contain), source (credit).
LIMIT: at most four items and one image.
USE: text with an image, photo or diagram. The file is in the chapter's resources folder.
-->

# Three questions before every model

1. Who reads the model?
2. Which question should it answer?
3. How detailed does it have to be?

<!--
The three questions overlap: audience, question and level of detail determine each other.
-->

---
layout: compare
kicker: Modelling processes
---

<!--
REQUIRED: a heading, content in ::left:: and ::right::.
OPTIONAL: kicker, a subheading with ### on each side.
LIMIT: at most four short items per side.
USE: two options side by side, for example as-is and to-be.
-->

# As-is process and to-be process

::left::

### As-is process

- Orders arrive by e-mail
- Availability is checked by phone
- Reply after up to two days

::right::

### To-be process

- Orders arrive through a form
- The system checks availability
- Confirmation right after submitting

<!--
The same structure on both sides makes the comparison easier.
-->

---
layout: goodbad
kicker: Modelling processes
leftIsGood: false
leftLabel: Option A
rightLabel: Option B
goodLabel: Recommended
badLabel: Avoid
---

<!--
REQUIRED: a heading as a question, content in ::left:: and ::right::, leftIsGood.
OPTIONAL: kicker, ::legend:: with the reason, leftLabel and rightLabel, goodLabel and badLabel.
LIMIT: short content, reason in one sentence.
USE: "Which option is right?" The verdict appears on the first click. Alternate leftIsGood from slide to slide, so that the answer is not always on the same side.
-->

# Which name is better?

::left::

Task “Invoice”

::right::

Task “Check invoice”

::legend::

Name a task with a verb and an object, so that it is clear what has to be done.

<!--
Let the group guess first, then click. In the PDF, the answer is visible at once.
-->

---
layout: interactive
kicker: Exercise · 10 minutes
icon: i-lucide-pencil-ruler
---

<!--
REQUIRED: a heading with the task or question for the group.
OPTIONAL: kicker, for example "Exercise · 10 minutes"; icon as a Lucide class i-lucide-…; color of the icon area (yellow, green, red, blue); one or two sentences.
LIMIT: one task per slide.
USE: hands over to the audience, for example for an exercise, a discussion or a vote.
-->

# Model the return of an order.

Work in pairs. Use at most six tasks and one gateway.

<!--
Watch the time, then have two solutions presented.
-->

---
layout: content
kicker: Live quiz
---

<!--
REQUIRED: the component QuizTime with name (name of the quiz) and questions (number of questions). The name is the heading, so there is no # Title.
OPTIONAL: kicker; join (page for joining); href (page where the lecturer starts the quiz), the start button only appears with it.
LIMIT: name at most two lines, nothing else on the slide.
USE: a live quiz, for example a Kahoot at the end of a chapter. The stack has one card per question. The animation plays every time the slide opens.
-->

<QuizTime name="BPMN basics" questions="5" join="https://kahoot.it" href="https://create.kahoot.it"></QuizTime>

<!--
Only start once everyone has joined. The quiz opens in a new tab; afterwards, continue here.
-->
