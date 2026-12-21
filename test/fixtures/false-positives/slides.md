---
theme: hs-hof
layout: cover
---

# False positives

---
layout: content
meta: Room #101
---

# Text with numbers

Ticket #123456 and #facade in the text, [anchor](#deface), issue #123.

~~~css
.x { color: #ff0000; }
~~~

- Item with code
  ```css
  .y { color: #00ff00; }
  ```

<card-grid cols="2">
<card title="Kebab">Text.</card>
</card-grid>

When i<n holds, a<b is smaller.

<v-click>Text</v-click>

Superscript<sup>2</sup> and <kbd>Ctrl</kbd>.

---
layout: compare
---

# Four and four

::left::

- a
- b
- c
- d

::right::

- e
- f
- g
- h

---
layout: content
---

# Lists and values

- First item that goes on
  in the next line
- Second item
with a lazy continuation

- Third item after a blank line

  Second paragraph in the third item
- Fourth item
- Fifth item

<Card title="#101" icon="i-lucide-pencil-ruler">Room.</Card>

<Figure src="/image.svg" caption="Input -> output" alt="Flow"></Figure>

An anchor {#anchor} and a set {a, b}.

````md
```
<Card title="Fence in a fence" class="text-red-500">Text.</Card>
```
````

---
layout: content
---

# More allowed forms

<Card title="Colon" icon="i-lucide:pencil">Text.</Card>

<Card title="Mask" icon="i-lucide-pencil?mask">Text.</Card>

- One
 - Two, indented by one space and still not a nested item
- Three

```js
const between = 'two lists'
```

- Four
- Five
- Six

````md
```mermaid
flowchart LR
  style A fill:#ff0000
```
````

````md magic-move
```js
const a = 1
const b = 2
const c = 3
```
```js
const a = 1
const b = 2
const d = 4
```
```js
const a = 1
const b = 2
const c = 3
const d = 4
```
````

---
layout: content
---

# Formulas, thematic breaks, an example in an example

- a
- b
- c
$$
x^2
$$

- d
- e
- f

***

- g
- h
- i

- ```html
  <div>Code block on the line of the list item</div>
  ```

```md
- Step

    ```bash
    npm ci
    ```
<div>still belongs to the example</div>
```

---
layout: interactive
icon: i-lucide-pencil
---

# Valid icon
