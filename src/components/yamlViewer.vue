<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  yaml: {
    type: String,
    required: true,
  },
})

const copied = ref(false)
const lines = computed(() => (props.yaml || '').trimEnd().split('\n'))

function valueTokens(val) {
  const trimmed = val.trim()
  if (!trimmed) return [{ text: val, cls: '' }]

  const lead = val.slice(0, val.indexOf(trimmed))
  const tokens = lead ? [{ text: lead, cls: '' }] : []

  if (/^(true|false|null|~)$/i.test(trimmed)) {
    tokens.push({ text: trimmed, cls: 'text-violet-400' })
  } else if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    tokens.push({ text: trimmed, cls: 'text-amber-300' })
  } else if (/^(['"]).*\1$/.test(trimmed)) {
    tokens.push({ text: trimmed, cls: 'text-emerald-400' })
  } else if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(trimmed)) {
    const eq = trimmed.indexOf('=')
    tokens.push({ text: trimmed.slice(0, eq), cls: 'text-amber-300' })
    tokens.push({ text: '=', cls: 'text-zinc-500' })
    tokens.push({ text: trimmed.slice(eq + 1), cls: 'text-emerald-400' })
  } else {
    tokens.push({ text: trimmed, cls: 'text-emerald-300' })
  }

  return tokens
}

function tokenizeLine(line) {
  if (/^\s*#/.test(line)) {
    return [{ text: line, cls: 'text-zinc-500 italic' }]
  }

  const listMatch = line.match(/^(\s*)(-\s+)(.*)$/)
  if (listMatch) {
    const [, indent, dash, rest] = listMatch
    return [
      { text: indent, cls: '' },
      { text: dash, cls: 'text-zinc-500' },
      ...valueTokens(rest),
    ]
  }

  const kvMatch = line.match(/^(\s*)([^:\s][^:]*?)(:)(.*)$/)
  if (kvMatch) {
    const [, indent, key, colon, rest] = kvMatch
    const keyCls = indent.length === 0 ? 'text-sky-400 font-medium' : 'text-cyan-300'
    return [
      { text: indent, cls: '' },
      { text: key, cls: keyCls },
      { text: colon, cls: 'text-zinc-500' },
      ...valueTokens(rest),
    ]
  }

  return [{ text: line, cls: 'text-zinc-200' }]
}

const highlightedLines = computed(() => lines.value.map(tokenizeLine))

async function copyYaml() {
  await navigator.clipboard.writeText(props.yaml)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

function downloadYaml() {
  const blob = new Blob([props.yaml], { type: 'text/yaml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'docker-compose.yml'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div
    class="m-4 bg-zinc-900/90 backdrop-blur rounded-xl border-zinc-800 hover:border-zinc-700 duration-200 border-2 overflow-hidden shadow-lg shadow-black/20"
  >
    <div
      class="flex items-center justify-between px-4 py-3 border-b border-zinc-800"
    >
      <div class="flex items-center gap-2">
        <span class="size-2.5 rounded-full bg-sky-400 shadow-sm shadow-sky-400/60"></span>
        <span class="font-mono text-sm text-zinc-200">docker-compose.yml</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="copyYaml"
          :class="
            copied
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200'
          "
          class="border text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
        >
          {{ copied ? 'Copied!' : 'Copy' }}
        </button>
        <button
          @click="downloadYaml"
          class="bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm shadow-sky-500/20 cursor-pointer"
        >
          Download
        </button>
      </div>
    </div>
    <div class="p-4 overflow-auto max-h-[calc(100vh-10rem)] font-mono text-sm leading-6 [scrollbar-width:thin] [scrollbar-color:#3f3f46_transparent]">
      <div
        v-for="(tokens, i) in highlightedLines"
        :key="i"
        class="flex hover:bg-zinc-800/40 rounded px-1 -mx-1"
      >
        <span class="w-8 shrink-0 select-none text-right pr-4 text-zinc-600">
          {{ i + 1 }}
        </span>
        <span class="whitespace-pre">
          <span v-for="(tok, j) in tokens" :key="j" :class="tok.cls">{{ tok.text }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
