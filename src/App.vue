<script setup>
import Header from './components/header.vue'
import YamlViewer from './components/yamlViewer.vue'
import YamlCreater from './components/yamlCreater.vue'
import { useCompose } from './composables/useCompose'

const { yamlOutput } = useCompose()
</script>

<template>
  <Header />
  <div class="flex flex-col lg:flex-row gap-4 items-start">
    <YamlCreater class="flex-1 w-full" />
    <YamlViewer class="flex-1 w-full lg:sticky lg:top-4" :yaml="yamlOutput" />
  </div>
</template>
