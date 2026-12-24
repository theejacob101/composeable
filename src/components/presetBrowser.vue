<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { MORE_PRESETS } from '../composables/useCompose'

const open = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['select'])

const CATEGORY_COLORS = {
  Databases: {
    text: 'text-blue-400',
    chip: 'bg-blue-500/15 border-blue-500/50 text-blue-300',
    bar: 'border-l-blue-500',
  },
  Tools: {
    text: 'text-violet-400',
    chip: 'bg-violet-500/15 border-violet-500/50 text-violet-300',
    bar: 'border-l-violet-500',
  },
  'Web servers': {
    text: 'text-emerald-400',
    chip: 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300',
    bar: 'border-l-emerald-500',
  },
  Communication: {
    text: 'text-orange-400',
    chip: 'bg-orange-500/15 border-orange-500/50 text-orange-300',
    bar: 'border-l-orange-500',
  },
  Monitoring: {
    text: 'text-amber-400',
    chip: 'bg-amber-500/15 border-amber-500/50 text-amber-300',
    bar: 'border-l-amber-500',
  },
  Apps: {
    text: 'text-pink-400',
    chip: 'bg-pink-500/15 border-pink-500/50 text-pink-300',
    bar: 'border-l-pink-500',
  },
  Games: {
    text: 'text-lime-400',
    chip: 'bg-lime-500/15 border-lime-500/50 text-lime-300',
    bar: 'border-l-lime-500',
  },
  Media: {
    text: 'text-rose-400',
    chip: 'bg-rose-500/15 border-rose-500/50 text-rose-300',
    bar: 'border-l-rose-500',
  },
  Downloads: {
    text: 'text-cyan-400',
    chip: 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300',
    bar: 'border-l-cyan-500',
  },
  Networking: {
    text: 'text-sky-400',
    chip: 'bg-sky-500/15 border-sky-500/50 text-sky-300',
    bar: 'border-l-sky-500',
  },
  Files: {
    text: 'text-teal-400',
    chip: 'bg-teal-500/15 border-teal-500/50 text-teal-300',
    bar: 'border-l-teal-500',
  },
  Security: {
    text: 'text-red-400',
    chip: 'bg-red-500/15 border-red-500/50 text-red-300',
    bar: 'border-l-red-500',
  },
  'Home automation': {
    text: 'text-yellow-400',
    chip: 'bg-yellow-500/15 border-yellow-500/50 text-yellow-300',
    bar: 'border-l-yellow-500',
  },
  AI: {
    text: 'text-fuchsia-400',
    chip: 'bg-fuchsia-500/15 border-fuchsia-500/50 text-fuchsia-300',
    bar: 'border-l-fuchsia-500',
  },
}
const colorFor = (c) =>
  CATEGORY_COLORS[c] || {
    text: 'text-zinc-500',
    chip: 'bg-zinc-100 text-zinc-900 border-zinc-100',
    bar: 'border-l-zinc-600',
  }

const search = ref('')
const category = ref('All')

const entries = Object.entries(MORE_PRESETS)
const categories = ['All', ...new Set(entries.map(([, p]) => p.category))]

const SORT_MODES = [
  { key: 'default', label: 'Default' },
  { key: 'az', label: 'A → Z' },
  { key: 'za', label: 'Z → A' },
  { key: 'category', label: 'Category' },
]
const sortIndex = ref(0)
const sortMode = computed(() => SORT_MODES[sortIndex.value])
function cycleSort() {
  sortIndex.value = (sortIndex.value + 1) % SORT_MODES.length
}

const sorted = computed(() => {
  const list = [...filtered.value]
  const byLabel = (a, b) => a[1].label.localeCompare(b[1].label)
  if (sortMode.value.key === 'az') list.sort(byLabel)
  else if (sortMode.value.key === 'za') list.sort((a, b) => byLabel(b, a))
  else if (sortMode.value.key === 'category')
    list.sort((a, b) => a[1].category.localeCompare(b[1].category) || byLabel(a, b))
  return list
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return entries.filter(([, p]) => {
    if (category.value !== 'All' && p.category !== category.value) return false
    if (!q) return true
    return [p.label, p.image, p.description, p.category].some((s) => s.toLowerCase().includes(q))
  })
})

function pick(key) {
  emit('select', key)
  open.value = false
}

function onKey(e) {
  if (e.key === 'Escape') open.value = false
}

watch(open, (val) => {
  if (val) {
    search.value = ''
    category.value = 'All'
  }
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      @click.self="open = false"
    >
      <div
        class="w-full max-w-2xl max-h-[80vh] flex flex-col bg-zinc-900 border-2 border-zinc-800 rounded-xl shadow-2xl shadow-black/40"
      >
        <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h3 class="font-semibold text-zinc-100">Browse images</h3>
          <button
            @click="open = false"
            class="text-zinc-400 hover:text-zinc-100 text-sm px-1.5 cursor-pointer"
            title="Close"
          >
            ✕
          </button>
        </div>

        <div class="px-4 pt-3 flex flex-col gap-3">
          <div class="flex items-center gap-2">
            <input
              v-model="search"
              placeholder="Search by name or image..."
              autofocus
              class="flex-1 min-w-0 bg-zinc-800/90 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500"
            />
            <button
              @click="cycleSort"
              title="Change sort order"
              class="shrink-0 whitespace-nowrap bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer"
            >
              Sort: {{ sortMode.label }}
            </button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="c in categories"
              :key="c"
              @click="category = c"
              :class="
                category === c
                  ? colorFor(c).chip
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-100'
              "
              class="border text-xs font-medium px-2.5 py-1 rounded-lg transition cursor-pointer"
            >
              {{ c }}
            </button>
          </div>
        </div>

        <div class="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            v-for="[key, p] in sorted"
            :key="key"
            @click="pick(key)"
            :class="colorFor(p.category).bar"
            class="text-left bg-zinc-950/70 border border-zinc-800 border-l-4 hover:border-zinc-600 rounded-xl p-3 transition cursor-pointer"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium text-sm text-zinc-100">{{ p.label }}</span>
              <span
                :class="colorFor(p.category).text"
                class="text-[10px] uppercase tracking-wide font-semibold"
                >{{ p.category }}</span
              >
            </div>
            <p class="text-xs text-zinc-400 mt-0.5">{{ p.description }}</p>
            <p class="text-xs font-mono text-zinc-500 mt-1.5 truncate">{{ p.image }}</p>
          </button>

          <p v-if="!filtered.length" class="col-span-full text-center text-sm text-zinc-400 py-6">
            No presets match "{{ search }}".
          </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>
