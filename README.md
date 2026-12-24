<div align="center">

<img width="120" height="120" alt="Composeable logo" src="public/favicon.svg" />

# Composeable

**Visually configure your Docker containers.**

Pick from 50+ ready-made presets, tweak ports, volumes and variables, and export a clean `docker-compose.yml`, all in your browser.

[![Docker image](https://github.com/theejacob101/composeable/actions/workflows/docker.yml/badge.svg)](https://github.com/theejacob101/composeable/actions/workflows/docker.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)

[**Try it online**](https://composeable.jacobevans.us) · [Self-host it](#-self-host-with-docker) · [Add a preset](CONTRIBUTING.md)

</div>

---

## ✨ Features

- **50+ presets** for popular self-hosted apps: Jellyfin, Plex, Immich, Pi-hole, Home Assistant, Vaultwarden, the *arr apps and more
- **Visual editor** for image, restart policy, command, ports, environment variables, volumes and `depends_on`
- **Live YAML preview** with syntax highlighting, one-click copy and download
- **Duplicate port warnings** so two services don't fight over the same port
- **Autosave** so a refresh never loses your work
- **Runs entirely in your browser**, with no account and nothing sent to a server

---

## 🧩 How it works

### 1. Choose your containers

Grab a quick-add preset or open **Browse more** to search all 50+ by name, category or image.

<div align="center">
<img width="85%" alt="Browsing presets in Composeable" src="https://github.com/user-attachments/assets/eea1e3db-40e5-471d-9e4b-95be60ef6997" />
</div>

### 2. Configure your services

Change ports, volumes, environment variables and more. Every preset starts from the app's official Docker setup.

<div align="center">
<img width="85%" alt="Editing a service in Composeable" src="https://github.com/user-attachments/assets/0544a47f-5d77-497c-9978-1bf0c75bc33c" />
</div>

### 3. Export your compose file

Copy or download the finished `docker-compose.yml`, then start everything with:

```bash
docker compose up -d
```

<div align="center">
<img width="85%" alt="Exporting the compose file from Composeable" src="https://github.com/user-attachments/assets/b9642b82-04dd-40c6-9259-82bd67c5fe48" />
</div>

---

## 🚀 Use it

### Online

Open [**composeable.jacobevans.us**](https://composeable.jacobevans.us). Nothing to install.

### 🐳 Self-host with Docker

Save this as `compose.yaml`:

```yaml
services:
  composeable:
    image: ghcr.io/theejacob101/composeable:latest
    container_name: composeable
    restart: unless-stopped
    ports:
      - 8080:80
```

Then run:

```bash
docker compose up -d
```

and open `http://localhost:8080`. Images are built for both `amd64` and `arm64`, so it runs on a Raspberry Pi too.

---

## 🛠️ Run it locally

You need [Node.js](https://nodejs.org/) 22.18+ or 24.12+.

```bash
git clone https://github.com/theejacob101/composeable.git
cd composeable
npm install
npm run dev
```

---

## 🤝 Contributing

New presets are the easiest way to help. Each one is a single YAML file in [`src/presets/`](src/presets), and the [contributing guide](CONTRIBUTING.md) walks you through it step by step.

---

## 📄 License

Composeable is released under the [MIT License](LICENSE).

---

<sub>🤖 **AI note:** Composeable was built with help from an AI coding assistant, which helped write code, research the official Docker configurations behind the presets, and draft documentation. Every change was reviewed and tested by me before it was added.</sub>
