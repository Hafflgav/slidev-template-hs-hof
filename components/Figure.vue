<script setup lang="ts">
import { computed } from 'vue'
import { useLabels } from '../composables/useLabels'
import { withBase } from '../utils/withBase'

const props = withDefaults(defineProps<{
  src: string
  alt?: string
  caption?: string
  source?: string
  /** Maximum image height; taller images are scaled down instead of running under the footer. */
  height?: string | number
}>(), {
  height: '300px',
})

const labels = useLabels()

// A number without a unit counts as px, as in the height attribute of <img>.
const maxHeight = computed(() => (/^\d+(?:\.\d+)?$/.test(String(props.height).trim()) ? `${String(props.height).trim()}px` : String(props.height)))
</script>

<template>
  <figure class="hof-figure">
    <img :src="withBase(src)" :alt="alt ?? ''" :style="{ maxHeight }">
    <figcaption v-if="caption || source">
      <span v-if="caption">{{ caption }}</span>
      <span v-if="source" class="hof-figure__source">{{ labels.source }} {{ source }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.hof-figure {
  margin: 0;
}

.hof-figure img {
  display: block;
  width: 100%;
  object-fit: contain;
  object-position: left center;
}

.hof-figure figcaption {
  display: flex;
  flex-direction: column;
  margin-top: 6px;
  font: 400 15px/21px var(--hof-font-body);
}

.hof-figure__source {
  color: var(--hof-text-muted);
  font-size: 13px;
  line-height: 18px;
}
</style>
