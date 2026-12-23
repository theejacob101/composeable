<script setup>
import { RouterView } from 'vue-router'
import Header from './components/header.vue'
import YamlViewer from './components/yamlViewer.vue'
import YamlCreater from './components/yamlCreater.vue'
</script>

<template>
  <Header />
  <div class="flex gap-4">
    <YamlCreater class="flex-1" />
    <YamlViewer class="flex-1" />
  </div>
</template>
