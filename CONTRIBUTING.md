<div align="center">
<img width="96" height="96" alt="Composeable logo" src="public/favicon.svg" />

# Contributing to Composeable

Thanks for helping out! The easiest way to contribute is **adding a preset**: one small YAML file, no Vue code needed.

</div>

---

## Contents

- [Ways to contribute](#ways-to-contribute)
- [Running Composeable locally](#running-composeable-locally)
- [How the project fits together](#how-the-project-fits-together)
- [Adding a preset](#adding-a-preset)
- [Branches and pull requests](#branches-and-pull-requests)
- [Before you open a pull request](#before-you-open-a-pull-request)

---

## Ways to contribute

| | What | Where |
| --- | --- | --- |
| 📦 | Add or fix a preset | `src/presets/` |
| 🐛 | Report a bug | [Open an issue](https://github.com/theejacob101/composeable/issues/new) |
| 💡 | Suggest a feature | [Open an issue](https://github.com/theejacob101/composeable/issues/new) |
| 🎨 | Improve the UI | `src/components/` |

---

## Running Composeable locally

You need **Node.js 22.18+ or 24.12+**, **git**, and a GitHub account.

**1. Fork the repo.** Click **Fork** at the top right of [the Composeable repo](https://github.com/theejacob101/composeable). This makes your own copy at `github.com/YOUR-USERNAME/composeable` that you can push to. When GitHub asks, untick **Copy the main branch only** so you also get `dev`.

**2. Clone your fork** and link it back to the original:

```bash
git clone https://github.com/YOUR-USERNAME/composeable.git
cd composeable
git remote add upstream https://github.com/theejacob101/composeable.git
git checkout dev
npm install
npm run dev
```

`origin` is your fork (where you push), and `upstream` is the original repo (where you get the latest changes).

Then open the address Vite prints (usually `http://localhost:5173`). The page reloads by itself when you save a file.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with live reload |
| `npm run build` | Builds the production site into `dist/` |
| `npm run lint` | Checks and fixes code style |
| `npm run format` | Formats the code with Prettier |

---

## How the project fits together

Composeable runs entirely in the browser. There's no backend.

```mermaid
flowchart LR
    P["📁 src/presets/*.yaml<br/>one file per preset"] -->|loaded at build time| C["⚙️ useCompose.js<br/>services + logic"]
    C --> E["✏️ yamlCreater.vue<br/>service editor"]
    E -->|edits services| C
    B["🔍 presetBrowser.vue<br/>Browse menu"] -->|add preset| C
    C -->|yamlOutput| V["📄 yamlViewer.vue<br/>preview, copy, download"]
```

```text
composeable/
├── public/
│   └── favicon.svg          # logo
├── src/
│   ├── presets/             # 👈 all presets live here, one YAML file each
│   ├── composables/
│   │   └── useCompose.js    # shared services list, preset loader, YAML output
│   ├── components/
│   │   ├── header.vue
│   │   ├── yamlCreater.vue  # service editor + quick add
│   │   ├── presetBrowser.vue # Browse menu + category colors
│   │   └── yamlViewer.vue   # highlighted YAML, copy, download
│   ├── App.vue              # page layout
│   └── style.css            # Tailwind + fonts
├── Dockerfile               # builds the site into an Nginx image
└── .github/workflows/       # publishes the image on every push to main
```

---

## Adding a preset

Every preset is a normal Docker Compose file with a few extra lines at the top for the Browse menu.

```mermaid
flowchart LR
    A["📝 Create<br/>src/presets/myapp.yaml"] --> B["🔄 npm run dev"]
    B --> C["🔍 Find it in<br/>Browse more"]
    C --> D["✅ Add it and check<br/>the YAML output"]
    D --> E["🚀 Open a pull request"]
```

### 1. Create the file

Name it after the app in lowercase, like `src/presets/jellyfin.yaml`. The file name is the preset's ID, so it must be unique.

```yaml
# Jellyfin
label: "Jellyfin"
category: "Media"
description: "Free media streaming server"

services:
  jellyfin:
    image: jellyfin/jellyfin:latest
    restart: unless-stopped
    ports:
      - "8096:8096/tcp"
      - "7359:7359/udp"
    volumes:
      - "./jellyfin/config:/config"
      - "./jellyfin/cache:/cache"
      - "./media:/media"
```

That's it. Vite picks up every `.yaml` file in `src/presets/` automatically.

### 2. Fields

**Menu fields** (Docker Compose ignores these):

| Field | Required | Example | Notes |
| --- | --- | --- | --- |
| `label` | ✅ | `"Jellyfin"` | Name shown on the card |
| `category` | ✅ | `"Media"` | Must be one of the categories below |
| `description` | ✅ | `"Free media streaming server"` | One short line |
| `includes` | | `[immichml, immichdb, valkey]` | Other preset IDs to add at the same time |
| `hidden` | | `true` | Hides a helper preset from the menu |

**Service fields** (under `services:` → service name):

| Field | Example | Notes |
| --- | --- | --- |
| `image` | `jellyfin/jellyfin:latest` | Use the image the project officially recommends |
| `restart` | `unless-stopped` | Use `unless-stopped` unless the docs say otherwise |
| `command` | `"tunnel --no-autoupdate run"` | Only if the container needs one |
| `ports` | `"8096:8096"` | Always quote ports. Add `/udp` when needed |
| `environment` | `TZ: "America/New_York"` | Quote values. Use `"changeme"` for passwords |
| `volumes` | `"./jellyfin/config:/config"` | Use `./appname/...` bind mounts |

### 3. Categories

Pick one of these. Each one has its own color in the Browse menu.

![Databases](https://img.shields.io/badge/Databases-3b82f6?style=flat)
![Tools](https://img.shields.io/badge/Tools-8b5cf6?style=flat)
![Web servers](https://img.shields.io/badge/Web%20servers-10b981?style=flat)
![Communication](https://img.shields.io/badge/Communication-f97316?style=flat)
![Monitoring](https://img.shields.io/badge/Monitoring-f59e0b?style=flat)
![Apps](https://img.shields.io/badge/Apps-ec4899?style=flat)
![Games](https://img.shields.io/badge/Games-84cc16?style=flat)
![Media](https://img.shields.io/badge/Media-f43f5e?style=flat)
![Downloads](https://img.shields.io/badge/Downloads-06b6d4?style=flat)
![Networking](https://img.shields.io/badge/Networking-0ea5e9?style=flat)
![Files](https://img.shields.io/badge/Files-14b8a6?style=flat)
![Security](https://img.shields.io/badge/Security-ef4444?style=flat)
![Home automation](https://img.shields.io/badge/Home%20automation-eab308?style=flat)
![AI](https://img.shields.io/badge/AI-d946ef?style=flat)

Need a new category? Add it to `CATEGORY_COLORS` in `src/components/presetBrowser.vue`, or it will show up gray.

### 4. Preset rules

- ✅ **Match the official docs.** Copy the image, ports, env vars and volume paths from the project's own Docker docs or compose example, and link that page in your pull request.
- ✅ **Keep official ports.** Don't remap host ports to avoid clashes with other presets; users can change ports themselves.
- ✅ **Use placeholders for secrets.** Passwords and tokens should be `"changeme"` or empty.
- ✅ **One service per file.** If an app needs more than one container (like Immich), make the helpers separate files with `hidden: true` and list them under `includes`.
- ❌ **No unofficial images** when an official one exists.

---

## Branches and pull requests

```mermaid
gitGraph
    commit id: "main"
    branch dev
    checkout dev
    commit id: "work happens here"
    branch my-preset
    checkout my-preset
    commit id: "add jellyfin.yaml"
    checkout dev
    merge my-preset id: "PR → dev"
    checkout main
    merge dev id: "release"
    commit id: "🐳 Docker image built"
```

- **`main`** is the released version. Every push to `main` builds a new Docker image at `ghcr.io/theejacob101/composeable`.
- **`dev`** is where new work goes. **Open pull requests against `dev`, not `main`.**

```mermaid
flowchart LR
    U["🏠 theejacob101/composeable<br/>(upstream)"] -->|"1. Fork"| F["🍴 YOUR-USERNAME/composeable<br/>(origin)"]
    F -->|"2. Clone"| L["💻 Your computer"]
    U -.->|"3. git pull upstream dev"| L
    L -->|"4. git push origin"| F
    F -->|"5. Pull request → dev"| U
```

Start each change from the latest `dev` on a new branch in your fork:

```bash
git checkout dev
git pull upstream dev          # get the latest changes from the original repo
git checkout -b add-jellyfin-preset
# make your changes
git add .
git commit -m "Add Jellyfin preset"
git push -u origin add-jellyfin-preset   # pushes to your fork
```

Then go to your fork on GitHub and click **Compare & pull request**. Make sure the base repository is `theejacob101/composeable` and the base branch is **`dev`**.

**Commit messages:** keep them short and say what changed, like `Add Jellyfin preset` or `Fix Pi-hole web port`.

---

## Before you open a pull request

- [ ] `npm run build` finishes with no errors
- [ ] Your preset shows up in **Browse more** under the right category
- [ ] Adding it produces the YAML you expect in the preview
- [ ] You linked the official docs you used (for presets)
- [ ] Your branch is up to date with `upstream/dev`
- [ ] Your pull request targets the `dev` branch of `theejacob101/composeable`

---

<div align="center">

By contributing, you agree that your work is released under the project's [MIT License](LICENSE).

</div>
