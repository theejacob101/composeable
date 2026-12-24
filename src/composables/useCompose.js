import { ref, computed, watch } from 'vue'
import { dump, load } from 'js-yaml'

// The blank template behind the "+ Custom" button
export const PRESETS = {
  custom: {
    label: 'Custom',
    name: 'app',
    image: '',
    restart: 'unless-stopped',
    command: '',
    ports: [],
    environment: [],
    volumes: [],
  },
}

// ---- Presets live in src/presets/*.yaml (one file per preset) ----
// "8080:80" or "127.0.0.1:5000:5000" -> { host, container }
export function parsePort(value) {
  const s = String(value)
  const i = s.lastIndexOf(':')
  return i < 0 ? { host: '', container: s } : { host: s.slice(0, i), container: s.slice(i + 1) }
}

// "./data:/app/data" -> { host, container }
export function parseVolume(value) {
  const s = String(value)
  const i = s.indexOf(':')
  return i < 0 ? { host: '', container: s } : { host: s.slice(0, i), container: s.slice(i + 1) }
}

// { KEY: value } or ["KEY=value"] -> [{ key, value }]
export function parseEnv(env) {
  if (!env) return []
  if (Array.isArray(env)) {
    return env.map((item) => {
      const s = String(item)
      const i = s.indexOf('=')
      return i < 0 ? { key: s, value: '' } : { key: s.slice(0, i), value: s.slice(i + 1) }
    })
  }
  return Object.entries(env).map(([key, value]) => ({
    key,
    value: value == null ? '' : String(value),
  }))
}

// Turn one preset file's text into the shape the editor uses
export function parsePreset(key, raw) {
  const doc = load(raw) || {}
  // Each file is a normal compose file: services -> one service
  const [name, svc] = Object.entries(doc.services || {})[0] || [key, {}]
  return {
    hidden: !!doc.hidden,
    preset: {
      label: doc.label || key,
      category: doc.category || 'Other',
      description: doc.description || '',
      ...(doc.includes?.length ? { includes: doc.includes } : {}),
      name: name || key,
      image: svc.image || '',
      restart: svc.restart || '',
      command: svc.command || '',
      ports: (svc.ports || []).map(parsePort),
      environment: parseEnv(svc.environment),
      volumes: (svc.volumes || []).map(parseVolume),
    },
  }
}

// Vite bundles every .yaml file in src/presets automatically.
// Drop a new file in that folder and it shows up in the Browse menu.
export const MORE_PRESETS = {}
// Helper containers that bundles (like Immich) add; not shown in the menu
export const HIDDEN_PRESETS = {}

const files = import.meta.glob('../presets/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
})
for (const [path, raw] of Object.entries(files)) {
  const key = path
    .split('/')
    .pop()
    .replace(/\.yaml$/, '')
  const { hidden, preset } = parsePreset(key, raw)
  ;(hidden ? HIDDEN_PRESETS : MORE_PRESETS)[key] = preset
}

const services = ref([
  {
    id: crypto.randomUUID(),
    name: 'composeable',
    image: 'ghcr.io/theejacob101/composeable:latest',
    restart: 'unless-stopped',
    command: '',
    ports: [{ host: '8080', container: '80' }],
    environment: [],
    volumes: [],
    dependsOn: [],
  },
])

export const STORAGE_KEY = 'composeable-services'

const saved = localStorage.getItem(STORAGE_KEY)
if (saved) {
  services.value = JSON.parse(saved)
}

watch(
  services,
  (newServices) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newServices))
  },
  { deep: true },
)

function uniqueName(base) {
  const existing = new Set(services.value.map((s) => s.name.trim()))
  if (!existing.has(base)) return base
  let i = 2
  while (existing.has(`${base}-${i}`)) i++
  return `${base}-${i}`
}

function findPreset(key) {
  return PRESETS[key] || MORE_PRESETS[key] || HIDDEN_PRESETS[key]
}

function createService(p) {
  const svc = {
    id: crypto.randomUUID(),
    name: uniqueName(p.name),
    image: p.image,
    restart: p.restart,
    command: p.command || '',
    ports: p.ports.map((x) => ({ ...x })),
    environment: p.environment.map((x) => ({ ...x })),
    volumes: p.volumes.map((x) => ({ ...x })),
    dependsOn: [],
  }
  services.value.push(svc)
  return services.value[services.value.length - 1]
}

function addService(presetKey = 'custom') {
  const p = findPreset(presetKey) || PRESETS.custom
  const main = createService(p)

  // Bundles (like Immich) add their helper containers and link them up
  if (p.includes?.length) {
    const helpers = p.includes.map((key) => [key, createService(findPreset(key))])
    const nameOf = (key) => helpers.find(([k]) => k === key)?.[1].name
    for (const env of main.environment) {
      if (env.key === 'DB_HOSTNAME' && nameOf('immichdb')) env.value = nameOf('immichdb')
      if (env.key === 'REDIS_HOSTNAME' && nameOf('valkey')) env.value = nameOf('valkey')
    }
    main.dependsOn = helpers.filter(([key]) => key !== 'immichml').map(([, s]) => s.id)
  }
}

function removeService(id) {
  const target = services.value.find((s) => s.id === id)
  services.value = services.value.filter((s) => s.id !== id)
  if (target) {
    for (const svc of services.value) {
      svc.dependsOn = svc.dependsOn.filter((d) => d !== target.id)
    }
  }
}

const duplicatePorts = computed(() => {
  const counts = {}
  for (const svc of services.value) {
    for (const p of svc.ports) {
      const host = String(p.host || '').trim()
      if (!host) continue
      const proto = String(p.container || '').includes('/udp') ? 'udp' : 'tcp'
      const key = `${host}/${proto}`
      counts[key] = (counts[key] || 0) + 1
    }
  }
  return new Set(
    Object.keys(counts)
      .filter((k) => counts[k] > 1)
      .map((k) => k.split('/')[0]),
  )
})

const yamlOutput = computed(() => {
  const compose = { services: {} }
  const idToName = Object.fromEntries(services.value.map((s) => [s.id, s.name.trim() || 'service']))

  for (const svc of services.value) {
    const name = svc.name.trim() || 'service'
    const entry = {}

    if (svc.image.trim()) entry.image = svc.image.trim()
    if (svc.restart) entry.restart = svc.restart
    if (svc.command?.trim()) entry.command = svc.command.trim()

    const ports = svc.ports
      .filter((p) => String(p.host).trim() && String(p.container).trim())
      .map((p) => `${String(p.host).trim()}:${String(p.container).trim()}`)
    if (ports.length) entry.ports = ports

    const env = svc.environment.filter((e) => e.key.trim()).map((e) => `${e.key.trim()}=${e.value}`)
    if (env.length) entry.environment = env

    const volumes = svc.volumes
      .filter((v) => v.host.trim() && v.container.trim())
      .map((v) => `${v.host.trim()}:${v.container.trim()}`)
    if (volumes.length) entry.volumes = volumes

    const deps = (svc.dependsOn || [])
      .map((depId) => idToName[depId])
      .filter((depName) => depName && depName !== name)
    if (deps.length) entry.depends_on = deps

    compose.services[name] = entry
  }

  return dump(compose, { noRefs: true, lineWidth: -1 })
})

export function useCompose() {
  return {
    services,
    yamlOutput,
    duplicatePorts,
    addService,
    removeService,
  }
}
