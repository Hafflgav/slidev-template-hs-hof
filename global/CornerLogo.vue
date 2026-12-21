<script setup lang="ts">
import { computed } from 'vue'
import { useNav } from '@slidev/client'
import HofLogo from '../components/HofLogo.vue'

const { currentLayout } = useNav()
// The title and closing slides show the large logo in their own layout. Here in
// the corner it stands still: constant motion next to the text is distracting.
const visible = computed(() => !['cover', 'closing'].includes(currentLayout.value ?? ''))
</script>

<template>
  <div v-if="visible" class="corner-logo" aria-hidden="true">
    <HofLogo />
  </div>
</template>

<style scoped>
/* Flush with the right edge of the content; clear space of about one emblem
   width (assumption, see docs/sources.md). */
.corner-logo {
  position: absolute;
  top: 22px;
  right: 56px;
  width: 92px;
  pointer-events: none;
}
</style>
