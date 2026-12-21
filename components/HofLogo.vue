<script setup lang="ts">
import { useLabels } from '../composables/useLabels'
import { logoIsPlaceholder, logoSrc } from '../composables/useLogo'

const labels = useLabels()
</script>

<template>
  <img
    class="hof-logo"
    :src="logoSrc"
    :alt="logoIsPlaceholder ? labels.logoPlaceholder : 'Hochschule Hof, University of Applied Sciences'"
  >
</template>
