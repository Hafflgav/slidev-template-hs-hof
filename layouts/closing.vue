<script setup lang="ts">
withDefaults(defineProps<{
  kicker?: string
  contactLabel?: string
  frontmatter?: Record<string, unknown>
}>(), {
  contactLabel: 'Kontakt',
})
</script>

<template>
  <div class="hof-slide closing">
    <!-- The same motif as on the title slide, with the contact area in place of
         the photo. The yellow area is modelled on the contact card on the page of
         the Department for Computer Science. -->
    <div class="closing__motif">
      <!-- Without ::contact::, the area stays as part of the motif, but without a label. -->
      <div class="closing__panel hof-plane hof-color-yellow hof-prose" :aria-hidden="$slots.contact ? undefined : 'true'">
        <template v-if="$slots.contact">
          <p class="hof-kicker">{{ contactLabel }}</p>
          <slot name="contact" />
        </template>
      </div>
      <div class="closing__bar hof-plane hof-color-green" aria-hidden="true" />
      <div class="closing__square hof-plane hof-color-red hof-multiply" aria-hidden="true" />
    </div>

    <HofLogo class="closing__logo" animated />
    <div class="closing__text hof-prose">
      <p v-if="kicker" class="hof-kicker">{{ kicker }}</p>
      <slot />
    </div>
  </div>
</template>

<style scoped>
/* Logo at the top, text at the bottom: a long title cannot run into the logo. */
.closing {
  display: grid;
  grid-template-columns: 365px;
  grid-template-rows: auto 1fr auto;
}

.closing__logo {
  width: 170px;
}

.closing__text {
  grid-row: 3;
}

.closing__text :deep(h1) {
  max-width: none;
  margin-bottom: 12px;
  font-size: 40px;
  line-height: 52px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.closing__text :deep(p:last-child) {
  margin-bottom: 0;
}

/* The bar and the square hang on the bottom edge of the contact area and move
   with it when it grows. The text starts to their right. */
.closing__motif {
  position: absolute;
  top: 100px;
  right: 0;
  width: 535px;
}

.closing__panel {
  box-sizing: border-box;
  width: 480px;
  min-height: 300px;
  margin-left: auto;
  padding: 32px 28px 32px 125px;
  overflow-wrap: anywhere;
}

.closing__panel :deep(p:not(.hof-kicker)) {
  margin-bottom: 4px;
  font-size: 18px;
  line-height: 27px;
}

.closing__panel :deep(a[href]) {
  font-weight: inherit;
}

.closing__bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 109px;
  height: 272px;
}

.closing__square {
  position: absolute;
  bottom: -54px;
  left: 55px;
  width: 109px;
  height: 109px;
}
</style>
