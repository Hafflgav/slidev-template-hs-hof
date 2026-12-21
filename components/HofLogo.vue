<script setup lang="ts">
import { computed } from 'vue'
import { configs, useNav, useSlideContext } from '@slidev/client'
import { useLabels } from '../composables/useLabels'
import { logoIsPlaceholder, logoMovingSrc, logoSrc } from '../composables/useLogo'

const props = defineProps<{
  /** Moves the emblem as on the website; only within a slide. */
  animated?: boolean
}>()

const labels = useLabels()

const { isPrintMode } = useNav()
const renderContext = props.animated ? useSlideContext().$renderContext : undefined

// The overview, slide previews and exports show the original without motion.
const moving = computed(() =>
  ['slide', 'presenter'].includes(renderContext?.value ?? '')
  && !isPrintMode.value
  && (configs.themeConfig as any)?.logoAnimation !== false,
)
</script>

<template>
  <picture class="hof-logo">
    <source v-if="moving && logoMovingSrc" :srcset="logoMovingSrc" media="(prefers-reduced-motion: no-preference)">
    <img
      :src="logoSrc"
      :alt="logoIsPlaceholder ? labels.logoPlaceholder : 'Hochschule Hof, University of Applied Sciences'"
    >
  </picture>
</template>

<style scoped>
.hof-logo,
.hof-logo img {
  display: block;
}

.hof-logo img {
  width: 100%;
}
</style>
