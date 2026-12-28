<script setup lang="ts">
import { computed } from 'vue'
import { configs, useIsSlideActive, useNav, useSlideContext } from '@slidev/client'
import { chapterColor } from '../utils/chapterColors.mjs'
import { isEnglish } from '../utils/isEnglish.mjs'

const props = defineProps<{
  /** Name of the quiz, also the heading of the slide */
  name: string
  /** Number of questions, also the number of cards */
  questions: number | string
  /** Page where the participants join */
  join?: string
  /** Page where the lecturer starts the quiz; without it, there is no start button */
  href?: string
}>()

const TEXT = {
  de: { question: 'Frage', questions: 'Fragen', join: 'Mitmachen auf', start: 'Quiz starten' },
  en: { question: 'question', questions: 'questions', join: 'Join at', start: 'Start the quiz' },
}
const text = TEXT[isEnglish(configs) ? 'en' : 'de']

const ANSWERS = [
  { color: 'red', shape: 'polygon(50% 0, 100% 100%, 0 100%)' },
  { color: 'blue', shape: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' },
  { color: 'yellow', shape: 'circle(50%)' },
  { color: 'green', shape: 'inset(6%)' },
]

const PODIUM = [
  { place: 2, color: 'blue', height: '150px', delay: '0.75s' },
  { place: 1, color: 'yellow', height: '200px', delay: '1s' },
  { place: 3, color: 'blue', height: '110px', delay: '0.5s' },
]

const { isPrintMode } = useNav()
const { $renderContext } = useSlideContext()
const active = useIsSlideActive()

// The class is added anew each time the slide opens, which starts the animation.
// Without it, in the overview, slide previews and exports, the end state is shown.
const running = computed(() => active.value && !isPrintMode.value && ['slide', 'presenter'].includes($renderContext.value))

const count = computed(() => Number(props.questions) || 1)

// The bottom card is rotated the most, the front one is straight. The fan stays
// within 16 degrees, and the last card always lands before the crown.
const cards = computed(() => {
  const last = count.value - 1
  return Array.from({ length: count.value }, (_, i) => ({
    color: i === last ? 'soft' : chapterColor(i),
    style: {
      '--turn': `${(last - i) * Math.min(4, 16 / last)}deg`,
      '--delay': `${i * Math.min(0.08, 1 / last)}s`,
    },
  }))
})

// The address for typing it in
const joinLabel = computed(() => props.join?.replace(/^https?:\/\//, '').replace(/\/$/, ''))

// A focused link would catch the arrow keys after returning from the quiz.
const blur = (event: MouseEvent) => (event.currentTarget as HTMLElement).blur()
</script>

<template>
  <div class="quiz hof-prose" :class="{ 'quiz--running': running }">
    <h1 class="quiz__name">{{ name }}</h1>
    <div class="quiz__text">
      <p>{{ count }} {{ count === 1 ? text.question : text.questions }}</p>
      <p v-if="join">{{ text.join }} <a :href="join" target="_blank" rel="noopener" @click="blur">{{ joinLabel }}</a></p>
      <a v-if="href" class="quiz__start hof-plane hof-color-blue" :href="href" target="_blank" rel="noopener" @click="blur">{{ text.start }}</a>
    </div>

    <div class="quiz__stage" aria-hidden="true">
      <div class="quiz__cards">
        <div v-for="(card, i) in cards" :key="i" class="quiz__card hof-plane" :class="`hof-color-${card.color}`" :style="card.style">
          <template v-if="i === cards.length - 1">
            <div class="quiz__count">1 / {{ count }}</div>
            <div class="quiz__answers">
              <div v-for="answer in ANSWERS" :key="answer.color" class="quiz__answer hof-plane" :class="`hof-color-${answer.color}`">
                <div class="quiz__shape" :style="{ clipPath: answer.shape }" />
              </div>
            </div>
          </template>
        </div>
      </div>
      <div class="quiz__podium">
        <div v-for="step in PODIUM" :key="step.place" class="quiz__step hof-plane" :class="`hof-color-${step.color}`" :style="{ '--height': step.height, '--delay': step.delay }">
          <div v-if="step.place === 1" class="quiz__crown i-lucide-crown" />
          {{ step.place }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quiz__name {
  font-size: 40px;
  line-height: 52px;
}

.quiz__text {
  max-width: 300px;
  overflow-wrap: anywhere;
}

.quiz__text p {
  margin-bottom: 4px;
  font-size: 20px;
  line-height: 30px;
}

/* With two classes, otherwise the black link colour from prose.css wins. */
.quiz__text .quiz__start {
  display: inline-block;
  margin-top: 20px;
  padding: 10px 20px;
  color: var(--hof-on-plane);
  font-size: 18px;
  line-height: 27px;
}

.quiz__start:focus-visible {
  outline: 3px solid var(--hof-accent);
  outline-offset: 2px;
}

/* At the bottom right of the slide, no matter how many lines the name needs. */
.quiz__stage {
  position: absolute;
  right: 56px;
  bottom: 56px;
  display: flex;
  align-items: flex-end;
  gap: 90px;
}

.quiz__cards {
  position: relative;
  width: 200px;
  height: 240px;
}

/* Rotated around the bottom right corner, no card sticks out below the base line. */
.quiz__card {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  padding: 16px;
  transform: rotate(var(--turn));
  transform-origin: 100% 100%;
}

.quiz__count {
  margin-bottom: 12px;
  font: 400 20px/28px var(--hof-font-heading);
}

.quiz__answers {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.quiz__answer {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 84px;
}

.quiz__shape {
  width: 36px;
  height: 36px;
  background: currentColor;
}

.quiz__podium {
  display: flex;
  align-items: flex-end;
  height: 290px;
  overflow: hidden;
}

/* 20 px are below the base line, so that no gap appears when the motion overshoots. */
.quiz__step {
  position: relative;
  box-sizing: border-box;
  width: 80px;
  height: calc(var(--height) + 20px);
  margin-bottom: -20px;
  padding-top: 12px;
  font: 400 32px/42px var(--hof-font-heading);
  text-align: center;
}

.quiz__crown {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 14px;
  color: var(--hof-text);
  font-size: 52px;
}

@media (prefers-reduced-motion: no-preference) {
  .quiz--running .quiz__card {
    animation: quiz-deal 0.45s cubic-bezier(0.22, 1, 0.36, 1) var(--delay) backwards;
  }

  .quiz--running .quiz__step {
    animation: quiz-grow 0.55s cubic-bezier(0.34, 1.4, 0.64, 1) var(--delay) backwards;
  }

  .quiz--running .quiz__crown {
    animation: quiz-crown 0.35s ease-out 1.45s backwards;
  }
}

@keyframes quiz-deal {
  from {
    opacity: 0;
    transform: translate(-100px, 60px);
  }

  30% {
    opacity: 1;
  }
}

@keyframes quiz-grow {
  from {
    transform: translateY(100%);
  }
}

@keyframes quiz-crown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
}
</style>
