<script setup>
import { useCompose } from '../composables/useCompose'

const { services } = useCompose()
</script>

<template>
  <header
    class="m-4 p-4 bg-zinc-900/90 backdrop-blur rounded-xl border-zinc-800 hover:border-sky-500/40 duration-200 border-2 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-black/20"
  >
    <div class="flex items-center gap-3">
      <div>
        <h1
          class="text-xl font-bold text-zinc-100"
        >
          Docker Compose YAML Builder
        </h1>
        <p class="text-xs text-zinc-400">
          Visually configure containers, ports, env vars, and volumes
        </p>
      </div>
    </div>

    <span
      class="text-xs font-mono font-medium px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300"
    >
      {{ services.length }} {{ services.length === 1 ? 'service' : 'services' }}
    </span>
  </header>
</template>
