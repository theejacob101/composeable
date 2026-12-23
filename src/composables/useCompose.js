import { ref, computed } from 'vue'
import { dump } from 'js-yaml'

export const PRESETS = {
  custom: {
    label: 'Custom',
    name: 'app',
    image: '',
    restart: 'unless-stopped',
    ports: [],
    environment: [],
    volumes: [],
  },
  nginx: {
    label: 'Nginx',
    name: 'web',
    image: 'nginx:alpine',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [],
    volumes: [{ host: './html', container: '/usr/share/nginx/html' }],
  },
  postgres: {
    label: 'Postgres',
    name: 'db',
    image: 'postgres:16-alpine',
    restart: 'unless-stopped',
    ports: [{ host: '5432', container: '5432' }],
    environment: [
      { key: 'POSTGRES_USER', value: 'postgres' },
      { key: 'POSTGRES_PASSWORD', value: 'changeme' },
      { key: 'POSTGRES_DB', value: 'app' },
    ],
    volumes: [{ host: './pgdata', container: '/var/lib/postgresql/data' }],
  },
  redis: {
    label: 'Redis',
    name: 'redis',
    image: 'redis:7-alpine',
    restart: 'unless-stopped',
    ports: [{ host: '6379', container: '6379' }],
    environment: [],
    volumes: [],
  },
  mysql: {
    label: 'MySQL',
    name: 'mysql',
    image: 'mysql:8',
    restart: 'unless-stopped',
    ports: [{ host: '3306', container: '3306' }],
    environment: [
      { key: 'MYSQL_ROOT_PASSWORD', value: 'changeme' },
      { key: 'MYSQL_DATABASE', value: 'app' },
    ],
    volumes: [{ host: './mysqldata', container: '/var/lib/mysql' }],
  },
}

const services = ref([
  {
    id: crypto.randomUUID(),
    name: 'web',
    image: 'nginx:alpine',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [{ key: 'NGINX_HOST', value: 'localhost' }],
    volumes: [],
    dependsOn: [],
  },
])

function uniqueName(base) {
  const existing = new Set(services.value.map((s) => s.name.trim()))
  if (!existing.has(base)) return base
  let i = 2
  while (existing.has(`${base}-${i}`)) i++
  return `${base}-${i}`
}

function addService(presetKey = 'custom') {
  const p = PRESETS[presetKey] || PRESETS.custom
  services.value.push({
    id: crypto.randomUUID(),
    name: uniqueName(p.name),
    image: p.image,
    restart: p.restart,
    ports: p.ports.map((x) => ({ ...x })),
    environment: p.environment.map((x) => ({ ...x })),
    volumes: p.volumes.map((x) => ({ ...x })),
    dependsOn: [],
  })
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
      if (host) counts[host] = (counts[host] || 0) + 1
    }
  }
  return new Set(Object.keys(counts).filter((k) => counts[k] > 1))
})

const yamlOutput = computed(() => {
  const compose = { services: {} }
  const idToName = Object.fromEntries(
    services.value.map((s) => [s.id, s.name.trim() || 'service']),
  )

  for (const svc of services.value) {
    const name = svc.name.trim() || 'service'
    const entry = {}

    if (svc.image.trim()) entry.image = svc.image.trim()
    if (svc.restart) entry.restart = svc.restart

    const ports = svc.ports
      .filter((p) => String(p.host).trim() && String(p.container).trim())
      .map((p) => `${String(p.host).trim()}:${String(p.container).trim()}`)
    if (ports.length) entry.ports = ports

    const env = svc.environment
      .filter((e) => e.key.trim())
      .map((e) => `${e.key.trim()}=${e.value}`)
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
