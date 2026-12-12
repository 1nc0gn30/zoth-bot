<div align="center">
  <img src="assets/hero-banner.svg" alt="Zoth Bot Desktop Companion — Architecture Banner" width="100%" />
</div>

<br />

<h1 align="center">Zoth Bot Desktop Companion</h1>

<p align="center">Local-first 3D WebGL desk companion for Zoth OS: Electron HUD, neural router, and loopback workstation on <code>127.0.0.1:8146</code>.</p>

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](LICENSE)
[![Workstation](https://img.shields.io/badge/Workstation-127.0.0.1%3A8146-38BDF8?style=flat-square)](http://127.0.0.1:8146)
[![Portal](https://img.shields.io/badge/Portal-%3A9335-8B5CF6?style=flat-square)](#mobile-edge-portal-libportaljs)
[![Dossier](https://img.shields.io/badge/Zoth_Studio_v2-Dossier-D4AF37?style=flat-square)](https://zoth.nullai.tech/tools/zoth-bot)

</div>

| Loopback workstation | Mobile portal | Security Rings | Neural harnesses |
| :---: | :---: | :---: | :---: |
| `127.0.0.1:8146` (`server.py`) | `:9335` (`ZOTH_PORTAL_PORT`) | 4 (`Rings 0–3`) | 4 (`hermes`, `grok`, `ollama`, `copilot`) |

## 30-Second Quickstart

```bash
git clone https://github.com/1nc0gn30/zoth-bot.git
cd zoth-bot
npm install

# Start the standalone loopback telemetry & workstation server on 127.0.0.1:8146
python3 server.py --host 127.0.0.1 --port 8146

# Launch the Electron 3D desktop companion (new terminal)
npm start
```

Verify: open `http://127.0.0.1:8146/health` (expect `"ok": true`), or run `./bin/zoth-bot --status`.

```mermaid
flowchart LR
    U[User] --> HUD[Electron HUD<br/>220x220 Orb / 432x760 Panel]
    U --> CLI[bin/zoth-bot CLI]
    CLI --> SRV[server.py :8146]
    HUD --> SRV
    SRV --> RINGS[Security Rings 0-3<br/>/api/rings]
    SRV --> MCP[Model Context Protocol registry<br/>/api/mcp]
    SRV --> HARN[Neural router<br/>hermes grok ollama copilot]
    HUD --> PORTAL[Mobile edge portal :9335<br/>token gated, 0600]
```

## What It Does

Zoth Bot is a local-first desk companion for Zoth OS (tool ID `zoth-bot`, category `Swarm & Core`). Four parts, each verified from disk:

1. **3D WebGL companion window** (`main.js`, `renderer/stage.js`) — frameless draggable orb (`220x220`) with status indicator, expanding to a `432x760` command HUD that renders `assets/zoth-guy.glb` (plus equippable `assets/azoth-mask.jpg` reference) on a Three.js PBR stage with self-hosted `.woff2` type (`Syne`, `Space Grotesk`, `JetBrains Mono`).
2. **Neural router** (`lib/agent.js`, `lib/providers.js`, `lib/sdkAgent.js`, `lib/hermes.js`, `lib/grok.js`) — CLI harnesses (Nous Hermes Agent, xAI Grok CLI, Hermes Copilot, local Ollama at `127.0.0.1:11434`) and direct Vercel AI SDK providers (`xai`, `openai`, `anthropic`, `google`, `ollama-sdk`) with local tools (`host_status`, `screenshot`, `clipboard_read`, `clipboard_write`, `run_command` behind an approval gate, `list_files`, `read_file`, `write_file`).
3. **Persistence and key handling** (`lib/db.js`, `lib/keyStore.js`, `lib/store.js`) — conversations, messages, jobs, and audit rows in SQLite (`better-sqlite3`) at `~/.config/zothos/zoth-bot/zoth-bot.db` (overridable via `ZOTH_BOT_ROOT`); API keys encrypted with Electron `safeStorage` into `keys.enc.json`, never plaintext in `state.json`.
4. **Security Rings and Model Context Protocol hub** (`lib/tools.js`, `server.py`) — Ring `0` SOVEREIGN, `1` SYSADMIN, `2` TOOLMASTER, `3` SPECTRE; reads `/etc/zothos/mcp-servers.json` and toggles entries via `/usr/local/bin/zoth-mcp`, with a 5-server deterministic fallback (`filesystem`, `memory`, `zoth-relay`, `ghidra-bridge`, `shodan-sentinel`).
5. **Mobile edge portal** (`lib/portal.js`, `lib/portalAuth.js`, `wear/`) — binds the detected Tailscale interface or `127.0.0.1` (see variables below); every request carries a `0600`-stored token (`portal-token`) by query parameter, `x-zoth-token` header, or `HttpOnly` cookie. Android Wear OS companion in `wear/`.

## Overview

| Property | Specification |
| :--- | :--- |
| **Tool ID** | `zoth-bot` |
| **Category** | `Swarm & Core` |
| **Loopback Workstation** | `http://127.0.0.1:8146` (`server.py`, `DEFAULT_PORT = 8146`) |
| **Mobile Edge Portal** | `127.0.0.1:9335` or `<tailscale-ip>:9335` (`ZOTH_PORTAL_PORT`, `0600` token gated) |
| **Zoth Studio v2 Dossier** | [`https://zoth.nullai.tech/tools/zoth-bot`](https://zoth.nullai.tech/tools/zoth-bot) (`http://127.0.0.1:3000/tools/zoth-bot`) |
| **ZothOS v3.4.0 CLI** | `zoth-bot` (`bin/zoth-bot`) |
| **TUI / Benchmark** | `bin/zoth-bot-tui` (`--json`, `--benchmark`, `--frames`) |
| **Summon Hotkeys** | `Ctrl+Shift+Space`, `Super+Shift+Z` |
| **License** | MIT — 100% Free & Open-Source |

## CLI & API

| Type | Command / Route | Purpose |
| :--- | :--- | :--- |
| CLI | `./bin/zoth-bot --help` | List all flags |
| CLI | `./bin/zoth-bot --status` | Daemon state, repo path, workbench URLs |
| CLI | `./bin/zoth-bot --json` | Deterministic JSON telemetry |
| CLI | `./bin/zoth-bot --rings --json` | Ring authority levels (`Rings 0–3`) |
| CLI | `./bin/zoth-bot --mcp --json` | Registered Model Context Protocol servers |
| CLI | `./bin/zoth-bot --harnesses` | Neural router harness list |
| CLI | `./bin/zoth-bot --ui` | Print workbench (`:3000/tools/zoth-bot`) and local (`:8146`) URLs |
| CLI | `./bin/zoth-bot --serve 8146` | Start `server.py` on the given port |
| TUI | `./bin/zoth-bot-tui --benchmark` | Deterministic latency benchmark + Braille telemetry |
| HTTP | `GET /health`, `GET /api/health` | Daemon health, version, loopback port, open-access flag |
| HTTP | `GET /api/status` | Active Ring, hotkeys, harnesses, support link |
| HTTP | `GET /api/rings` | Ring definitions (`Rings 0–3`) and active state |
| HTTP | `GET /api/mcp` | Parsed MCP registry from `/etc/zothos/mcp-servers.json` (with fallback) |

### Slash Commands (Desktop HUD)

| Command | Action |
| :--- | :--- |
| `/status` | Probe host daemon ports, active Security Ring, CPU load, and memory usage |
| `/provider [id] [model]` | List or switch direct SDK (`xai`, `openai`, `anthropic`, `google`, `ollama-sdk`) or CLI harnesses |
| `/key <id> <secret>` | Encrypt and store provider API key via OS keyring (`safeStorage`) |
| `/hermes [model]` | Switch active harness to Nous Research Hermes Agent |
| `/grok [model]` | Switch active harness to xAI Grok CLI |
| `/ollama [model]` | Switch active harness to local Ollama (`127.0.0.1:11434`) |
| `/ring <0-3>` | Switch ZothOS Security Ring (`0`=Sovereign, `1`=Sysadmin, `2`=Toolmaster, `3`=Spectre) |
| `/mcp` | Open the MCP Server Hub drawer |
| `/pocket` | Open the Pocket Workspace file explorer drawer |
| `/screen` | Capture desktop screenshot into Pocket Workspace |
| `/goal <text>` | Add a persistent goal for the active teammate |
| `/remember <fact>` | Append a durable memory entry to teammate `memory.md` |

### Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `ZOTH_BOT_ROOT` | `~/.config/zothos/zoth-bot` | State, workspace, SQLite DB, and token directory |
| `ZOTH_PORTAL_HOST` | Detected `<tailscale-ip>` or `127.0.0.1` | Bind host for the `:9335` mobile portal |
| `ZOTH_PORTAL_PORT` | `9335` | TCP port for the mobile edge portal |
| `ZOTH_PEER_IP` | Dynamic `tailscale status --json` | Optional fallback peer IP for Taildrop handoff |
| `ZOTH_PEER_NAME` | `pixel-10-pro` | Optional fallback peer hostname for Taildrop |

## Testing & Verification

```bash
# Node/Electron ABI unit tests (SQLite DB, portal token auth, providers, SDK agent)
npm test

# Run Python HTTP & Security Ring endpoint tests
python3 -m pytest -q

# Verify CLI flags and JSON output
./bin/zoth-bot --help
./bin/zoth-bot --json
```

Covered by `tests/test_zoth_bot.py` (ring/harness invariants, `/health`, `/api/rings`, `/api/mcp`, host allowlist, loopback-only CORS, neutral server banner) and `tests/test_zothbot_share.mjs` plus `test/*.test.js` (share-query parsing, DB, portal auth, providers, SDK agent).

<details>
<summary>Repository tree</summary>

```
zoth-bot/
├── assets/            hero-banner.svg, icons, zoth-guy.glb, azoth-mask.jpg
├── bin/               zoth-bot (CLI), zoth-bot-tui (benchmark TUI)
├── docs/              WORKSPACE-CONSOLIDATION.md
├── electron/          main.cjs
├── lib/               agent, providers, sdkAgent, db, tools, portal, store, …
├── main.js            Electron entry (orb 220x220 / HUD 432x760)
├── preload.js
├── public/            index.html, zothbot_share.js, og-banner.jpg, robots.txt
├── renderer/          app.js, stage.js, style.css, pixel.html, fonts/, vendor/
├── server.py          loopback workstation (DEFAULT_PORT = 8146)
├── shots/             home_desktop/mobile/tablet.jpg
├── test/              db, portalAuth, providers, sdkAgent (node)
├── tests/             test_zoth_bot.py, test_zothbot_share.mjs (python/node)
├── wear/              Android Wear OS companion
├── package.json       start: electron --no-sandbox . / test: electron --test test/
└── netlify.toml
```

</details>

## Support

Zoth Bot is 100% free and open-source with zero paywalls or feature gates. Optional support:

- [Buy Us a Coffee via Stripe](https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X)
- **Solana Tip Address**: `GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK`

## License

Released under the [MIT License](LICENSE). Engineered by **Neal Frazier Tech (@1nc0gn30) • NullAI Platform** · [GitHub (zoth-bot)](https://github.com/1nc0gn30/zoth-bot) · [NullAI Platform](https://nullai.tech).
