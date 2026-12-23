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
    image: 'postgres:19-alpine',
    restart: 'unless-stopped',
    ports: [{ host: '5432', container: '5432' }],
    environment: [
      { key: 'POSTGRES_USER', value: 'postgres' },
      { key: 'POSTGRES_PASSWORD', value: 'changeme' },
      { key: 'POSTGRES_DB', value: 'app' },
    ],
    volumes: [{ host: './pgdata', container: '/var/lib/postgresql' }],
  },
  redis: {
    label: 'Redis',
    name: 'redis',
    image: 'redis:8-alpine',
    restart: 'unless-stopped',
    ports: [{ host: '6379', container: '6379' }],
    environment: [],
    volumes: [{ host: './redisdata', container: '/data' }],
  },
  mysql: {
    label: 'MySQL',
    name: 'mysql',
    image: 'mysql:9',
    restart: 'unless-stopped',
    ports: [{ host: '3306', container: '3306' }],
    environment: [
      { key: 'MYSQL_ROOT_PASSWORD', value: 'changeme' },
      { key: 'MYSQL_DATABASE', value: 'app' },
      { key: 'MYSQL_USER', value: 'wordpress' },
      { key: 'MYSQL_PASSWORD', value: 'changeme' },
    ],
    volumes: [{ host: './mysqldata', container: '/var/lib/mysql' }],
  },
}

export const MORE_PRESETS = {
  mongo: {
    label: 'MongoDB', category: 'Databases', description: 'Document database',
    name: 'mongo', image: 'mongo:8', restart: 'unless-stopped',
    ports: [{ host: '27017', container: '27017' }],
    environment: [
      { key: 'MONGO_INITDB_ROOT_USERNAME', value: 'root' },
      { key: 'MONGO_INITDB_ROOT_PASSWORD', value: 'changeme' },
    ],
    volumes: [{ host: './mongodata', container: '/data/db' }],
  },
  mariadb: {
    label: 'MariaDB', category: 'Databases', description: 'Drop-in MySQL replacement',
    name: 'mariadb', image: 'mariadb:12.3', restart: 'unless-stopped',
    ports: [{ host: '3306', container: '3306' }],
    environment: [
      { key: 'MARIADB_ROOT_PASSWORD', value: 'changeme' },
      { key: 'MARIADB_DATABASE', value: 'app' },
    ],
    volumes: [{ host: './mariadbdata', container: '/var/lib/mysql' }],
  },
  adminer: {
    label: 'Adminer', category: 'Tools', description: 'Web UI for managing databases',
    name: 'adminer', image: 'adminer:latest', restart: 'unless-stopped',
    ports: [{ host: '8081', container: '8080' }],
    environment: [], volumes: [],
  },
  portainer: {
    label: 'Portainer', category: 'Tools', description: 'Web UI for managing Docker',
    name: 'portainer', image: 'portainer/portainer-ce:lts', restart: 'unless-stopped',
    ports: [{ host: '9443', container: '9443' }, { host: '8000', container: '8000' }],
    environment: [],
    volumes: [
      { host: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { host: './portainer', container: '/data' },
    ],
  },
  caddy: {
    label: 'Caddy', category: 'Web servers', description: 'Web server with automatic HTTPS',
    name: 'caddy', image: 'caddy:2-alpine', restart: 'unless-stopped',
    ports: [
      { host: '80', container: '80' },
      { host: '443', container: '443' },
      { host: '443', container: '443/udp' },
    ],
    environment: [],
    volumes: [
      { host: './conf', container: '/etc/caddy' },
      { host: './caddy_data', container: '/data' },
      { host: './caddy_config', container: '/config' },
    ],
  },
  httpd: {
    label: 'Apache', category: 'Web servers', description: 'Apache HTTP server',
    name: 'apache', image: 'httpd:2.4-alpine', restart: 'unless-stopped',
    ports: [{ host: '8082', container: '80' }],
    environment: [],
    volumes: [{ host: './htdocs', container: '/usr/local/apache2/htdocs' }],
  },
  rabbitmq: {
    label: 'RabbitMQ', category: 'Messaging', description: 'Message broker with a management UI',
    name: 'rabbitmq', image: 'rabbitmq:4-management', restart: 'unless-stopped',
    ports: [{ host: '5672', container: '5672' }, { host: '15672', container: '15672' }],
    environment: [
      { key: 'RABBITMQ_DEFAULT_USER', value: 'admin' },
      { key: 'RABBITMQ_DEFAULT_PASS', value: 'changeme' },
    ],
    volumes: [{ host: './rabbitmq', container: '/var/lib/rabbitmq' }],
  },
  grafana: {
    label: 'Grafana', category: 'Monitoring', description: 'Dashboards and charts',
    name: 'grafana', image: 'grafana/grafana:latest', restart: 'unless-stopped',
    ports: [{ host: '3000', container: '3000' }],
    environment: [],
    volumes: [{ host: './grafana', container: '/var/lib/grafana' }],
  },
  prometheus: {
    label: 'Prometheus', category: 'Monitoring', description: 'Metrics collection',
    name: 'prometheus', image: 'prom/prometheus:latest', restart: 'unless-stopped',
    ports: [{ host: '9090', container: '9090' }],
    environment: [],
    volumes: [
      { host: './prometheus.yml', container: '/etc/prometheus/prometheus.yml' },
      { host: './prometheus-data', container: '/prometheus' },
    ],
  },
  uptimekuma: {
    label: 'Uptime Kuma', category: 'Monitoring', description: 'Uptime and status page monitor',
    name: 'uptime-kuma', image: 'louislam/uptime-kuma:2', restart: 'unless-stopped',
    ports: [{ host: '3001', container: '3001' }],
    environment: [],
    volumes: [{ host: './uptime-kuma', container: '/app/data' }],
  },
  wordpress: {
    label: 'WordPress', category: 'Apps', description: 'Blog and website CMS (pair with MySQL)',
    name: 'wordpress', image: 'wordpress:latest', restart: 'unless-stopped',
    ports: [{ host: '8000', container: '80' }],
    environment: [
      { key: 'WORDPRESS_DB_HOST', value: 'mysql' },
      { key: 'WORDPRESS_DB_USER', value: 'wordpress' },
      { key: 'WORDPRESS_DB_PASSWORD', value: 'changeme' },
      { key: 'WORDPRESS_DB_NAME', value: 'app' },
    ],
    volumes: [{ host: './wordpress', container: '/var/www/html' }],
  },
  minecraft: {
    label: 'Minecraft', category: 'Games', description: 'Java Edition server',
    name: 'minecraft', image: 'itzg/minecraft-server:latest', restart: 'unless-stopped',
    ports: [{ host: '25565', container: '25565' }],
    environment: [
      { key: 'EULA', value: 'TRUE' },
      { key: 'MEMORY', value: '2G' },
    ],
    volumes: [{ host: './minecraft', container: '/data' }],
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
  const p = PRESETS[presetKey] || MORE_PRESETS[presetKey] || PRESETS.custom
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
