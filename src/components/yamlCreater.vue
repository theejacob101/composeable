<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { PRESETS, MORE_PRESETS, useCompose, STORAGE_KEY } from '../composables/useCompose'
import PresetBrowser from './presetBrowser.vue'

const { services, duplicatePorts, addService, removeService } = useCompose()

// Custom plus up to 4 random presets, picked fresh on every page load.
// If they'd push "Browse more" onto a second line, different ones are picked.
const pool = [
  ...Object.entries(PRESETS).filter(([key]) => key !== 'custom'),
  ...Object.entries(MORE_PRESETS),
]
function shuffled(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const byLabelLength = [...pool].sort((a, b) => a[1].label.length - b[1].label.length)

const picks = ref(shuffled(pool).slice(0, 4))
const presetEntries = computed(() => [['custom', PRESETS.custom], ...picks.value])
const presetRow = ref(null)

function rowWraps() {
  const kids = presetRow.value ? [...presetRow.value.children] : []
  if (kids.length < 2) return false
  const top = kids[0].offsetTop
  return kids.some((k) => k.offsetTop > top + 2)
}

let fitting = false
async function fitRow() {
  if (fitting) return
  fitting = true
  await nextTick()
  if (rowWraps()) {
    let fitted = false
    for (let count = 4; count >= 0 && !fitted; count--) {
      for (let attempt = 0; attempt < 20 && !fitted; attempt++) {
        picks.value = shuffled(pool).slice(0, count)
        await nextTick()
        fitted = !rowWraps()
      }
      if (!fitted) {
        picks.value = byLabelLength.slice(0, count)
        await nextTick()
        fitted = !rowWraps()
      }
    }
  }
  fitting = false
}

// Clicking a quick-add preset adds it, slides the rest over, and adds a new random one at the end
async function quickAdd(key) {
  addService(key)
  if (key === 'custom') return
  const index = picks.value.findIndex(([k]) => k === key)
  if (index < 0) return
  const shown = new Set(picks.value.map(([k]) => k))
  const candidates = shuffled(pool.filter(([k]) => !shown.has(k)))
  for (const candidate of candidates.slice(0, 20)) {
    picks.value = [...picks.value.filter((_, i) => i !== index), candidate]
    await nextTick()
    if (!rowWraps()) return
  }
  fitRow()
}

let resizeObserver
onMounted(() => {
  fitRow()
  resizeObserver = new ResizeObserver(() => fitRow())
  if (presetRow.value) resizeObserver.observe(presetRow.value.parentElement)
})
onBeforeUnmount(() => resizeObserver?.disconnect())

const browseOpen = ref(false)

const CUSTOM_STYLE =
  'bg-sky-500 hover:bg-sky-400 text-zinc-950 font-semibold shadow-sm shadow-sky-500/20'
const PRESET_STYLE =
  'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-medium'

function toggleDepend(svc, otherId) {
  if (svc.dependsOn.includes(otherId)) {
    svc.dependsOn = svc.dependsOn.filter((id) => id !== otherId)
  } else {
    svc.dependsOn.push(otherId)
  }
}

const clearCompose = () => {
  localStorage.removeItem(STORAGE_KEY)
  window.location.reload()
}
</script>

<template>
  <div
    class="m-4 p-4 bg-zinc-900/90 backdrop-blur rounded-xl border-zinc-800 hover:border-zinc-700 duration-200 border-2 flex flex-col gap-4 shadow-lg shadow-black/20"
  >
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
      <div>
        <h2 class="font-semibold text-base text-zinc-100">Services</h2>
        <p class="text-xs text-zinc-400">
          Add a preset or custom container to build your Compose file
        </p>
      </div>
      <div ref="presetRow" class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="[key, preset] in presetEntries"
          :key="key"
          @click="quickAdd(key)"
          :class="key === 'custom' ? CUSTOM_STYLE : PRESET_STYLE"
          class="text-xs px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
        >
          + {{ preset.label }}
        </button>
        <button
          @click="browseOpen = true"
          class="bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
        >
          Browse more…
        </button>
        <button
          @click="clearCompose"
          class="self-end bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium px-2.5 py-1.5 rounded-lg transition cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>

    <div
      v-if="duplicatePorts.size"
      class="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg px-3 py-2"
    >
      Duplicate host port{{ duplicatePorts.size > 1 ? 's' : '' }}:
      <span class="font-mono font-semibold">{{ [...duplicatePorts].join(', ') }}</span>
    </div>

    <div v-if="!services.length" class="text-center py-8 text-zinc-400 text-sm">
      No services yet — click a preset above to add one.
    </div>

    <div
      v-for="svc in services"
      :key="svc.id"
      class="bg-zinc-950/70 border border-zinc-800 border-l-4 border-l-sky-500/80 rounded-xl p-4 flex flex-col gap-4"
    >
      <div class="flex items-center justify-between gap-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
          <label class="flex flex-col gap-1">
            <span class="text-xs text-zinc-400">Service name</span>
            <input
              v-model="svc.name"
              placeholder="web"
              class="bg-zinc-800/90 border border-zinc-700 rounded-lg h-9 px-2.5 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
            />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs text-zinc-400">Image</span>
            <input
              v-model="svc.image"
              placeholder="nginx:alpine"
              class="bg-zinc-800/90 border border-zinc-700 rounded-lg h-9 px-2.5 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
            />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-xs text-zinc-400">Restart policy</span>
            <select
              v-model="svc.restart"
              class="bg-zinc-800/90 border border-zinc-700 rounded-lg h-9 px-2 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
            >
              <option value="">none</option>
              <option value="no">no</option>
              <option value="always">always</option>
              <option value="on-failure">on-failure</option>
              <option value="unless-stopped">unless-stopped</option>
            </select>
          </label>
        </div>
        <button
          @click="removeService(svc.id)"
          title="Remove service"
          class="self-end bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium h-9 px-2.5 rounded-lg transition cursor-pointer"
        >
          Remove
        </button>
      </div>

      <label class="flex flex-col gap-1">
        <span class="text-xs text-zinc-400">Command (optional)</span>
        <input
          v-model="svc.command"
          placeholder="e.g. tunnel --no-autoupdate run"
          class="bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
        />
      </label>

      <!-- Ports -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-zinc-400">Ports (host : container)</span>
          <button
            @click="svc.ports.push({ host: '', container: '' })"
            class="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            + Add port
          </button>
        </div>
        <div v-for="(port, idx) in svc.ports" :key="idx" class="flex items-center gap-2">
          <input
            v-model="port.host"
            placeholder="8080"
            :class="
              duplicatePorts.has(String(port.host).trim()) ? 'border-rose-500' : 'border-zinc-700'
            "
            class="w-full bg-zinc-800/90 border rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <span class="text-zinc-500 font-mono">:</span>
          <input
            v-model="port.container"
            placeholder="80"
            class="w-full bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <button
            @click="svc.ports.splice(idx, 1)"
            class="text-zinc-500 hover:text-rose-400 px-1.5 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Environment -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-zinc-400">Environment (KEY = VALUE)</span>
          <button
            @click="svc.environment.push({ key: '', value: '' })"
            class="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            + Add env
          </button>
        </div>
        <div v-for="(env, idx) in svc.environment" :key="idx" class="flex items-center gap-2">
          <input
            v-model="env.key"
            placeholder="NODE_ENV"
            class="w-full bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <span class="text-zinc-500 font-mono">=</span>
          <input
            v-model="env.value"
            placeholder="production"
            class="w-full bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <button
            @click="svc.environment.splice(idx, 1)"
            class="text-zinc-500 hover:text-rose-400 px-1.5 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Volumes -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-zinc-400">Volumes (host : container)</span>
          <button
            @click="svc.volumes.push({ host: '', container: '' })"
            class="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            + Add volume
          </button>
        </div>
        <div v-for="(vol, idx) in svc.volumes" :key="idx" class="flex items-center gap-2">
          <input
            v-model="vol.host"
            placeholder="./data"
            class="w-full bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <span class="text-zinc-500 font-mono">:</span>
          <input
            v-model="vol.container"
            placeholder="/app/data"
            class="w-full bg-zinc-800/90 border border-zinc-700 rounded-lg px-2.5 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
          />
          <button
            @click="svc.volumes.splice(idx, 1)"
            class="text-zinc-500 hover:text-rose-400 px-1.5 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Depends On -->
      <div v-if="services.length > 1" class="flex flex-col gap-1.5">
        <span class="text-xs font-medium text-zinc-400">Depends on</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="other in services.filter((s) => s.id !== svc.id)"
            :key="other.id"
            @click="toggleDepend(svc, other.id)"
            :class="
              svc.dependsOn.includes(other.id)
                ? 'bg-violet-500/20 border-violet-400 text-violet-300'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-zinc-100'
            "
            class="border text-xs font-mono px-2.5 py-1 rounded-lg transition cursor-pointer"
          >
            {{ other.name.trim() || 'service' }}
          </button>
        </div>
      </div>
    </div>
    <PresetBrowser v-model:open="browseOpen" @select="addService" />
  </div>
</template>
