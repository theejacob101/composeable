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
  composeable: {
    label: 'Composeable',
    category: 'Tools',
    description: 'This app! Visually configure your Docker Containers',
    name: 'composeable',
    image: 'ghcr.io/theejacob101/composeable:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [],
    volumes: [],
  },
  mongo: {
    label: 'MongoDB',
    category: 'Databases',
    description: 'Document database',
    name: 'mongo',
    image: 'mongo:8',
    restart: 'unless-stopped',
    ports: [{ host: '27017', container: '27017' }],
    environment: [
      { key: 'MONGO_INITDB_ROOT_USERNAME', value: 'root' },
      { key: 'MONGO_INITDB_ROOT_PASSWORD', value: 'changeme' },
    ],
    volumes: [{ host: './mongodata', container: '/data/db' }],
  },
  mariadb: {
    label: 'MariaDB',
    category: 'Databases',
    description: 'Drop-in MySQL replacement',
    name: 'mariadb',
    image: 'mariadb:12.3',
    restart: 'unless-stopped',
    ports: [{ host: '3306', container: '3306' }],
    environment: [
      { key: 'MARIADB_ROOT_PASSWORD', value: 'changeme' },
      { key: 'MARIADB_DATABASE', value: 'app' },
    ],
    volumes: [{ host: './mariadbdata', container: '/var/lib/mysql' }],
  },
  adminer: {
    label: 'Adminer',
    category: 'Tools',
    description: 'Web UI for managing databases',
    name: 'adminer',
    image: 'adminer:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '8080' }],
    environment: [],
    volumes: [],
  },
  portainer: {
    label: 'Portainer',
    category: 'Tools',
    description: 'Web UI for managing Docker',
    name: 'portainer',
    image: 'portainer/portainer-ce:lts',
    restart: 'unless-stopped',
    ports: [
      { host: '9443', container: '9443' },
      { host: '8000', container: '8000' },
    ],
    environment: [],
    volumes: [
      { host: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { host: './portainer', container: '/data' },
    ],
  },
  caddy: {
    label: 'Caddy',
    category: 'Web servers',
    description: 'Web server with automatic HTTPS',
    name: 'caddy',
    image: 'caddy:2-alpine',
    restart: 'unless-stopped',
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
    label: 'Apache',
    category: 'Web servers',
    description: 'Apache HTTP server',
    name: 'apache',
    image: 'httpd:2.4-alpine',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [],
    volumes: [{ host: './htdocs', container: '/usr/local/apache2/htdocs' }],
  },
  rabbitmq: {
    label: 'RabbitMQ',
    category: 'Communication',
    description: 'Message broker with a management UI',
    name: 'rabbitmq',
    image: 'rabbitmq:4-management',
    restart: 'unless-stopped',
    ports: [
      { host: '5672', container: '5672' },
      { host: '15672', container: '15672' },
    ],
    environment: [
      { key: 'RABBITMQ_DEFAULT_USER', value: 'admin' },
      { key: 'RABBITMQ_DEFAULT_PASS', value: 'changeme' },
    ],
    volumes: [{ host: './rabbitmq', container: '/var/lib/rabbitmq' }],
  },
  grafana: {
    label: 'Grafana',
    category: 'Monitoring',
    description: 'Dashboards and charts',
    name: 'grafana',
    image: 'grafana/grafana:latest',
    restart: 'unless-stopped',
    ports: [{ host: '3000', container: '3000' }],
    environment: [],
    volumes: [{ host: './grafana', container: '/var/lib/grafana' }],
  },
  prometheus: {
    label: 'Prometheus',
    category: 'Monitoring',
    description: 'Metrics collection',
    name: 'prometheus',
    image: 'prom/prometheus:latest',
    restart: 'unless-stopped',
    ports: [{ host: '9090', container: '9090' }],
    environment: [],
    volumes: [
      { host: './prometheus.yml', container: '/etc/prometheus/prometheus.yml' },
      { host: './prometheus-data', container: '/prometheus' },
    ],
  },
  uptimekuma: {
    label: 'Uptime Kuma',
    category: 'Monitoring',
    description: 'Uptime and status page monitor',
    name: 'uptime-kuma',
    image: 'louislam/uptime-kuma:2',
    restart: 'unless-stopped',
    ports: [{ host: '3001', container: '3001' }],
    environment: [],
    volumes: [{ host: './uptime-kuma', container: '/app/data' }],
  },
  wordpress: {
    label: 'WordPress',
    category: 'Apps',
    description: 'Blog and website CMS (pair with MySQL)',
    name: 'wordpress',
    image: 'wordpress:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [
      { key: 'WORDPRESS_DB_HOST', value: 'mysql' },
      { key: 'WORDPRESS_DB_USER', value: 'wordpress' },
      { key: 'WORDPRESS_DB_PASSWORD', value: 'changeme' },
      { key: 'WORDPRESS_DB_NAME', value: 'app' },
    ],
    volumes: [{ host: './wordpress', container: '/var/www/html' }],
  },
  minecraft: {
    label: 'Minecraft',
    category: 'Games',
    description: 'Java Edition server',
    name: 'minecraft',
    image: 'itzg/minecraft-server:latest',
    restart: 'unless-stopped',
    ports: [{ host: '25565', container: '25565' }],
    environment: [
      { key: 'EULA', value: 'TRUE' },
      { key: 'MEMORY', value: '2G' },
    ],
    volumes: [{ host: './minecraft', container: '/data' }],
  },
  fabricator: {
    label: 'Fabricator',
    category: 'Games',
    description: 'Self-hosted web dashboard for managing Minecraft servers.',
    name: 'fabricator',
    image: 'ghcr.io/philderks/fabricator:latest',
    restart: 'unless-stopped',
    ports: [{ host: '127.0.0.1:5000', container: '5000' }],
    environment: [
      { key: 'FLASK_ENV', value: 'production' },
      { key: 'PLAYIT_ENABLED', value: 'true' },
    ],
    volumes: [{ host: './fabricator', container: '/data' }],
  },
  dozzle: {
    label: 'Dozzle',
    category: 'Monitoring',
    description: 'Live Docker log viewer',
    name: 'dozzle',
    image: 'amir20/dozzle:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '8080' }],
    environment: [],
    volumes: [
      { host: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { host: './dozzle', container: '/data' },
    ],
  },
  homepage: {
    label: 'Homepage',
    category: 'Tools',
    description: 'Dashboard for your services',
    name: 'homepage',
    image: 'ghcr.io/gethomepage/homepage:latest',
    restart: 'unless-stopped',
    ports: [{ host: '3000', container: '3000' }],
    environment: [{ key: 'HOMEPAGE_ALLOWED_HOSTS', value: 'localhost:3000' }],
    volumes: [
      { host: './homepage/config', container: '/app/config' },
      { host: '/var/run/docker.sock', container: '/var/run/docker.sock' },
    ],
  },
  navidrome: {
    label: 'Navidrome',
    category: 'Media',
    description: 'Music streaming server',
    name: 'navidrome',
    image: 'navidrome/navidrome:latest',
    restart: 'unless-stopped',
    ports: [{ host: '4533', container: '4533' }],
    environment: [],
    volumes: [
      { host: './navidrome/data', container: '/data' },
      { host: './music', container: '/music' },
    ],
  },
  speedtest: {
    label: 'Speedtest Tracker',
    category: 'Monitoring',
    description: 'Tracks internet speed over time',
    name: 'speedtest',
    image: 'lscr.io/linuxserver/speedtest-tracker:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '8080', container: '80' },
      { host: '8443', container: '443' },
    ],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
      { key: 'APP_KEY', value: '' },
      { key: 'APP_URL', value: 'http://localhost:8080' },
      { key: 'DB_CONNECTION', value: 'sqlite' },
    ],
    volumes: [{ host: './speedtest', container: '/config' }],
  },
  pihole: {
    label: 'Pi-hole',
    category: 'Networking',
    description: 'Network-wide ad blocking DNS',
    name: 'pihole',
    image: 'pihole/pihole:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '53', container: '53/tcp' },
      { host: '53', container: '53/udp' },
      { host: '80', container: '80' },
      { host: '443', container: '443' },
    ],
    environment: [
      { key: 'TZ', value: 'America/New_York' },
      { key: 'FTLCONF_webserver_api_password', value: 'changeme' },
      { key: 'FTLCONF_dns_listeningMode', value: 'ALL' },
    ],
    volumes: [{ host: './pihole', container: '/etc/pihole' }],
  },
  radarr: {
    label: 'Radarr',
    category: 'Downloads',
    description: 'Movie collection manager',
    name: 'radarr',
    image: 'lscr.io/linuxserver/radarr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '7878', container: '7878' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [
      { host: './radarr/config', container: '/config' },
      { host: './movies', container: '/movies' },
      { host: './downloads', container: '/downloads' },
    ],
  },
  sonarr: {
    label: 'Sonarr',
    category: 'Downloads',
    description: 'TV show collection manager',
    name: 'sonarr',
    image: 'lscr.io/linuxserver/sonarr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8989', container: '8989' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [
      { host: './sonarr/config', container: '/config' },
      { host: './tv', container: '/tv' },
      { host: './downloads', container: '/downloads' },
    ],
  },
  lidarr: {
    label: 'Lidarr',
    category: 'Downloads',
    description: 'Music collection manager',
    name: 'lidarr',
    image: 'lscr.io/linuxserver/lidarr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8686', container: '8686' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [
      { host: './lidarr/config', container: '/config' },
      { host: './music', container: '/music' },
      { host: './downloads', container: '/downloads' },
    ],
  },
  jellyfin: {
    label: 'Jellyfin',
    category: 'Media',
    description: 'Free media streaming server',
    name: 'jellyfin',
    image: 'jellyfin/jellyfin:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '8096', container: '8096/tcp' },
      { host: '7359', container: '7359/udp' },
    ],
    environment: [],
    volumes: [
      { host: './jellyfin/config', container: '/config' },
      { host: './jellyfin/cache', container: '/cache' },
      { host: './media', container: '/media' },
    ],
  },
  plex: {
    label: 'Plex',
    category: 'Media',
    description: 'Media streaming server',
    name: 'plex',
    image: 'plexinc/pms-docker:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '32400', container: '32400/tcp' },
      { host: '8324', container: '8324/tcp' },
      { host: '32469', container: '32469/tcp' },
      { host: '1900', container: '1900/udp' },
      { host: '32410', container: '32410/udp' },
      { host: '32412', container: '32412/udp' },
      { host: '32413', container: '32413/udp' },
      { host: '32414', container: '32414/udp' },
    ],
    environment: [
      { key: 'TZ', value: 'America/New_York' },
      { key: 'PLEX_CLAIM', value: '' },
    ],
    volumes: [
      { host: './plex/config', container: '/config' },
      { host: './plex/transcode', container: '/transcode' },
      { host: './media', container: '/data' },
    ],
  },
  homeassistant: {
    label: 'Home Assistant',
    category: 'Home automation',
    description: 'Home automation hub',
    name: 'homeassistant',
    image: 'ghcr.io/home-assistant/home-assistant:stable',
    restart: 'unless-stopped',
    ports: [{ host: '8123', container: '8123' }],
    environment: [{ key: 'TZ', value: 'America/New_York' }],
    volumes: [{ host: './homeassistant', container: '/config' }],
  },
  immich: {
    label: 'Immich',
    category: 'Media',
    description: 'Photo backup (adds its ML, database and Valkey containers)',
    name: 'immich',
    image: 'ghcr.io/immich-app/immich-server:release',
    restart: 'unless-stopped',
    includes: ['immichml', 'immichdb', 'valkey'],
    ports: [{ host: '2283', container: '2283' }],
    environment: [
      { key: 'DB_HOSTNAME', value: 'immich-db' },
      { key: 'DB_USERNAME', value: 'postgres' },
      { key: 'DB_PASSWORD', value: 'changeme' },
      { key: 'DB_DATABASE_NAME', value: 'immich' },
      { key: 'REDIS_HOSTNAME', value: 'valkey' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [
      { host: './immich/library', container: '/data' },
      { host: './immich/cache', container: '/cache' },
    ],
  },
  valkey: {
    label: 'Valkey',
    category: 'Databases',
    description: 'Redis-compatible cache (Immich, Paperless)',
    name: 'valkey',
    image: 'valkey/valkey:9-alpine',
    restart: 'unless-stopped',
    ports: [],
    environment: [],
    volumes: [{ host: './valkey', container: '/data' }],
  },
  vaultwarden: {
    label: 'Vaultwarden',
    category: 'Security',
    description: 'Self-hosted Bitwarden password manager',
    name: 'vaultwarden',
    image: 'vaultwarden/server:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8000', container: '80' }],
    environment: [{ key: 'DOMAIN', value: 'http://localhost:8000' }],
    volumes: [{ host: './vaultwarden', container: '/data' }],
  },
  watchtower: {
    label: 'Watchtower',
    category: 'Tools',
    description: 'Auto-updates your containers',
    name: 'watchtower',
    image: 'nickfedor/watchtower:latest',
    restart: 'unless-stopped',
    ports: [],
    environment: [],
    volumes: [{ host: '/var/run/docker.sock', container: '/var/run/docker.sock' }],
  },
  cloudflared: {
    label: 'Cloudflare Tunnel',
    category: 'Networking',
    description: 'Expose services through a Cloudflare Tunnel',
    name: 'cloudflared',
    image: 'cloudflare/cloudflared:latest',
    restart: 'unless-stopped',
    command: 'tunnel --no-autoupdate run',
    ports: [],
    environment: [{ key: 'TUNNEL_TOKEN', value: 'changeme' }],
    volumes: [],
  },
  pairdrop: {
    label: 'PairDrop (Snapdrop)',
    category: 'Communication',
    description: 'Local file sharing in the browser',
    name: 'pairdrop',
    image: 'lscr.io/linuxserver/pairdrop:latest',
    restart: 'unless-stopped',
    ports: [{ host: '3000', container: '3000' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
      { key: 'WS_FALLBACK', value: 'false' },
    ],
    volumes: [],
  },
  prowlarr: {
    label: 'Prowlarr',
    category: 'Downloads',
    description: 'Indexer manager for the *arr apps',
    name: 'prowlarr',
    image: 'lscr.io/linuxserver/prowlarr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '9696', container: '9696' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [{ host: './prowlarr/config', container: '/config' }],
  },
  qbittorrent: {
    label: 'qBittorrent',
    category: 'Downloads',
    description: 'Torrent download client',
    name: 'qbittorrent',
    image: 'lscr.io/linuxserver/qbittorrent:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '8080', container: '8080' },
      { host: '6881', container: '6881' },
      { host: '6881', container: '6881/udp' },
    ],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
      { key: 'WEBUI_PORT', value: '8080' },
      { key: 'TORRENTING_PORT', value: '6881' },
    ],
    volumes: [
      { host: './qbittorrent/config', container: '/config' },
      { host: './downloads', container: '/downloads' },
    ],
  },
  bazarr: {
    label: 'Bazarr',
    category: 'Downloads',
    description: 'Subtitle downloader for Sonarr/Radarr',
    name: 'bazarr',
    image: 'lscr.io/linuxserver/bazarr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '6767', container: '6767' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [
      { host: './bazarr/config', container: '/config' },
      { host: './movies', container: '/movies' },
      { host: './tv', container: '/tv' },
    ],
  },
  seerr: {
    label: 'Seerr',
    category: 'Media',
    description: 'Media requests (formerly Overseerr/Jellyseerr)',
    name: 'seerr',
    image: 'ghcr.io/seerr-team/seerr:latest',
    restart: 'unless-stopped',
    ports: [{ host: '5055', container: '5055' }],
    environment: [{ key: 'TZ', value: 'America/New_York' }],
    volumes: [{ host: './seerr/config', container: '/app/config' }],
  },
  tautulli: {
    label: 'Tautulli',
    category: 'Media',
    description: 'Plex monitoring and stats',
    name: 'tautulli',
    image: 'lscr.io/linuxserver/tautulli:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8181', container: '8181' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [{ host: './tautulli/config', container: '/config' }],
  },
  audiobookshelf: {
    label: 'Audiobookshelf',
    category: 'Media',
    description: 'Audiobook and podcast server',
    name: 'audiobookshelf',
    image: 'ghcr.io/advplyr/audiobookshelf:latest',
    restart: 'unless-stopped',
    ports: [{ host: '13378', container: '80' }],
    environment: [],
    volumes: [
      { host: './audiobookshelf/audiobooks', container: '/audiobooks' },
      { host: './audiobookshelf/podcasts', container: '/podcasts' },
      { host: './audiobookshelf/metadata', container: '/metadata' },
      { host: './audiobookshelf/config', container: '/config' },
    ],
  },
  nextcloud: {
    label: 'Nextcloud',
    category: 'Files',
    description: 'Self-hosted file sync and share',
    name: 'nextcloud',
    image: 'nextcloud:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [],
    volumes: [{ host: './nextcloud', container: '/var/www/html' }],
  },
  gitea: {
    label: 'Gitea',
    category: 'Tools',
    description: 'Self-hosted Git service',
    name: 'gitea',
    image: 'docker.gitea.com/gitea:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '3000', container: '3000' },
      { host: '222', container: '22' },
    ],
    environment: [
      { key: 'USER_UID', value: '1000' },
      { key: 'USER_GID', value: '1000' },
    ],
    volumes: [{ host: './gitea', container: '/data' }],
  },
  paperless: {
    label: 'Paperless-ngx',
    category: 'Files',
    description: 'Document archive (add Valkey too)',
    name: 'paperless',
    image: 'ghcr.io/paperless-ngx/paperless-ngx:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8000', container: '8000' }],
    environment: [
      { key: 'PAPERLESS_REDIS', value: 'redis://valkey:6379' },
      { key: 'PAPERLESS_DBENGINE', value: 'sqlite' },
      { key: 'PAPERLESS_TIME_ZONE', value: 'America/New_York' },
    ],
    volumes: [
      { host: './paperless/data', container: '/usr/src/paperless/data' },
      { host: './paperless/media', container: '/usr/src/paperless/media' },
      { host: './paperless/export', container: '/usr/src/paperless/export' },
      { host: './paperless/consume', container: '/usr/src/paperless/consume' },
    ],
  },
  syncthing: {
    label: 'Syncthing',
    category: 'Files',
    description: 'Peer-to-peer file sync',
    name: 'syncthing',
    image: 'syncthing/syncthing:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '8384', container: '8384' },
      { host: '22000', container: '22000/tcp' },
      { host: '22000', container: '22000/udp' },
      { host: '21027', container: '21027/udp' },
    ],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
    ],
    volumes: [{ host: './syncthing', container: '/var/syncthing' }],
  },
  nginxproxymanager: {
    label: 'Nginx Proxy Manager',
    category: 'Networking',
    description: 'Reverse proxy with a web UI',
    name: 'nginx-proxy-manager',
    image: 'jc21/nginx-proxy-manager:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '80', container: '80' },
      { host: '81', container: '81' },
      { host: '443', container: '443' },
    ],
    environment: [{ key: 'TZ', value: 'America/New_York' }],
    volumes: [
      { host: './npm/data', container: '/data' },
      { host: './npm/letsencrypt', container: '/etc/letsencrypt' },
    ],
  },
  traefik: {
    label: 'Traefik',
    category: 'Networking',
    description: 'Reverse proxy with auto service discovery',
    name: 'traefik',
    image: 'traefik:v3',
    restart: 'unless-stopped',
    ports: [
      { host: '80', container: '80' },
      { host: '8080', container: '8080' },
    ],
    environment: [],
    volumes: [
      { host: './traefik/traefik.yml', container: '/etc/traefik/traefik.yml' },
      { host: '/var/run/docker.sock', container: '/var/run/docker.sock' },
    ],
  },
  adguardhome: {
    label: 'AdGuard Home',
    category: 'Networking',
    description: 'Network-wide ad blocking DNS',
    name: 'adguardhome',
    image: 'adguard/adguardhome:latest',
    restart: 'unless-stopped',
    ports: [
      { host: '53', container: '53/tcp' },
      { host: '53', container: '53/udp' },
      { host: '3000', container: '3000/tcp' },
    ],
    environment: [],
    volumes: [
      { host: './adguard/work', container: '/opt/adguardhome/work' },
      { host: './adguard/conf', container: '/opt/adguardhome/conf' },
    ],
  },
  freshrss: {
    label: 'FreshRSS',
    category: 'Apps',
    description: 'RSS feed reader',
    name: 'freshrss',
    image: 'freshrss/freshrss:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8080', container: '80' }],
    environment: [
      { key: 'TZ', value: 'America/New_York' },
      { key: 'CRON_MIN', value: '2,32' },
    ],
    volumes: [{ host: './freshrss/data', container: '/var/www/FreshRSS/data' }],
  },
  codeserver: {
    label: 'Code-server',
    category: 'Tools',
    description: 'VS Code in the browser',
    name: 'code-server',
    image: 'lscr.io/linuxserver/code-server:latest',
    restart: 'unless-stopped',
    ports: [{ host: '8443', container: '8443' }],
    environment: [
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
      { key: 'PASSWORD', value: 'changeme' },
    ],
    volumes: [{ host: './code-server/config', container: '/config' }],
  },
  mealie: {
    label: 'Mealie',
    category: 'Apps',
    description: 'Recipe manager and meal planner',
    name: 'mealie',
    image: 'ghcr.io/mealie-recipes/mealie:latest',
    restart: 'unless-stopped',
    ports: [{ host: '9925', container: '9000' }],
    environment: [
      { key: 'ALLOW_SIGNUP', value: 'false' },
      { key: 'PUID', value: '1000' },
      { key: 'PGID', value: '1000' },
      { key: 'TZ', value: 'America/New_York' },
    ],
    volumes: [{ host: './mealie/data', container: '/app/data' }],
  },
  n8n: {
    label: 'n8n',
    category: 'Apps',
    description: 'Workflow automation',
    name: 'n8n',
    image: 'n8nio/n8n:latest',
    restart: 'unless-stopped',
    ports: [{ host: '5678', container: '5678' }],
    environment: [
      { key: 'GENERIC_TIMEZONE', value: 'America/New_York' },
      { key: 'TZ', value: 'America/New_York' },
      { key: 'N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS', value: 'true' },
    ],
    volumes: [{ host: './n8n', container: '/home/node/.n8n' }],
  },
  ollama: {
    label: 'Ollama',
    category: 'AI',
    description: 'Run local AI models',
    name: 'ollama',
    image: 'ollama/ollama:latest',
    restart: 'unless-stopped',
    ports: [{ host: '11434', container: '11434' }],
    environment: [],
    volumes: [{ host: './ollama', container: '/root/.ollama' }],
  },
  openwebui: {
    label: 'Open WebUI',
    category: 'AI',
    description: 'Chat UI for Ollama and other models',
    name: 'open-webui',
    image: 'ghcr.io/open-webui/open-webui:main',
    restart: 'unless-stopped',
    ports: [{ host: '3000', container: '8080' }],
    environment: [
      { key: 'WEBUI_SECRET_KEY', value: 'changeme' },
      { key: 'OLLAMA_BASE_URL', value: 'http://ollama:11434' },
    ],
    volumes: [{ host: './open-webui', container: '/app/backend/data' }],
  },
}

// Helper containers added by bundles; not shown in the Browse menu
export const HIDDEN_PRESETS = {
  immichml: {
    label: 'Immich ML',
    category: 'Media',
    description: 'Immich machine learning (face/object search)',
    name: 'immich-ml',
    image: 'ghcr.io/immich-app/immich-machine-learning:release',
    restart: 'unless-stopped',
    ports: [],
    environment: [],
    volumes: [{ host: './immich/model-cache', container: '/cache' }],
  },
  immichdb: {
    label: 'Immich DB',
    category: 'Databases',
    description: 'Postgres with vector search for Immich',
    name: 'immich-db',
    image: 'ghcr.io/immich-app/postgres:19-vectorchord1.5.0',
    restart: 'unless-stopped',
    ports: [],
    environment: [
      { key: 'POSTGRES_USER', value: 'postgres' },
      { key: 'POSTGRES_PASSWORD', value: 'changeme' },
      { key: 'POSTGRES_DB', value: 'immich' },
      { key: 'POSTGRES_INITDB_ARGS', value: '--data-checksums' },
    ],
    volumes: [{ host: './immich/postgres', container: '/var/lib/postgresql/data' }],
  },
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
