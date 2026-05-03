<div align="center">

<img src="source/controls/plugins/temp/images/cover.png" alt="SypherAI" width="100%"/>

# SypherAI v3

**Next-generation multi-platform bot framework with a full web dashboard.**

[![Version](https://img.shields.io/badge/version-6.0.0--beta-blue?style=flat-square)](https://github.com/Exocore-Organization)
[![License](https://img.shields.io/badge/license-Proprietary-red?style=flat-square)](./LICENSE)
[![Organization](https://img.shields.io/badge/org-Exocore-purple?style=flat-square)](https://github.com/Exocore-Organization)
[![Author](https://img.shields.io/badge/author-Francis%20Loyd%20Raval-orange?style=flat-square)](https://github.com/itsmehoshino)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)

</div>

---

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Platforms](#platforms)
- [Dashboard](#dashboard)
- [Installation](#installation)
- [Configuration](#configuration)
- [Command Layout](#command-layout)
- [Response API](#response-api)
- [Markup Tags](#markup-tags)
- [File Structure](#file-structure)
- [Credits](#credits)
- [License](#license)

---

## Introduction

**SypherAI** is a complete reinvention of the [HoshinoBETA](https://github.com/itsmeakhiro/HoshinoBETA) framework — rebuilt from scratch by [**Francis Loyd Raval**](https://github.com/itsmehoshino) under the [**Exocore Organization**](https://github.com/Exocore-Organization).

Version 3 introduces a production-grade web dashboard, multi-role authentication, encrypted configuration, and a fully typed TypeScript architecture — making it one of the most advanced open chatbot frameworks available.

> **Status:** Active development (InDev Beta 6.0). Report bugs via [GitHub Issues](https://github.com/Exocore-Organization).

---

## Features

### Core Framework
- **Full TypeScript** — strict typing, path aliases, compile-time safety
- **Multi-platform** — Telegram, Discord, Facebook Messenger, Pagebot
- **Write once, run anywhere** — commands work across all platforms without changes
- **Unified dispatcher** — single event pipeline for all platforms
- **Command auto-loader** — drop a file in the right folder, bot picks it up
- **Cooldown system** — per-user, per-command rate limiting
- **Maintenance mode** — disable commands globally or per-command
- **Troll module** — passive listeners triggered by keyword patterns
- **AutoFonts** — dynamic font download from Google Fonts for canvas rendering
- **Message tag parser** — `<title>`, `<msg>`, `<code>`, `<photo>`, `<fonts>` markup
- **GlobalDB** — MongoDB key-value store, one line per collection
- **Gradient logger** — colour-coded terminal output with 30 gradient themes

### Web Dashboard (port 5000)
- **macOS Sequoia-inspired UI** — dark/light mode toggle
- **Live bot status** — real-time online/offline indicators per platform
- **System stats** — memory, disk, CPU, uptime, command count
- **Bot settings editor** — prefix, display name, bio, auto-rename per platform
- **Token manager** — save, reveal (masked), and status-check bot tokens
- **Apply Name** — push display name live to Telegram and Discord
- **Commands page** — list, toggle maintenance, edit, create & delete custom commands
- **Users page** — full admin user management
- **Profile page** — change own password, change PIN (admin)
- **Stalk tools** — lookup users/groups on Discord, Telegram, and Pagebot
- **Telegram Groups** — view all known groups, leave any group from the dashboard
- **Discord** — invite URL generator, guild count, user lookup

### Security
- **Multi-role auth** — `admin` / `user` roles with JWT (7-day expiry)
- **PIN entry gate** — access code screen before login
- **Self-registration** — users can register after passing the PIN
- **AES-256-GCM encryption** — `owner.json` and `pin.json` encrypted at rest
- **bcrypt passwords** — 10-round hashing, never stored in plaintext
- **Obfuscated build** — compiled JS is obfuscated before deployment

---

## Platforms

| Platform | Status | Notes |
|----------|--------|-------|
| **Telegram** | ✅ Active | Full support — polling, inline, group tracking |
| **Discord** | ✅ Active | discord.js v14, slash-command ready |
| **Facebook Messenger (FCA)** | ⚠️ Maintenance | MQTT adapter, migrating to Axera-FCA |
| **Pagebot (FB Pages / Instagram)** | 🚧 Scaffold | Webhook-based, stalk + config working |

---

## Dashboard

The dashboard is a React + Vite SPA served on **port 5000**.

```
http://localhost:5000
```

### Auth flow

```
PIN screen  →  Login / Register  →  Dashboard
```

Default credentials (change after first boot):

| Field | Default |
|-------|---------|
| Email | `admin@sypher.ai` |
| Password | `admin123` |
| PIN | set in `owner.json` → `accessCode` |

### Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/dashboard` | All | System stats + platform status |
| `/dashboard/discord` | All | Discord bot info, settings, stalk, invite |
| `/dashboard/telegram` | All | Telegram bot info, settings, stalk, groups |
| `/dashboard/fca` | All | FCA bot info and cookies |
| `/dashboard/pagebot` | All | Pagebot webhook + stalk |
| `/dashboard/commands` | Admin | Command management + custom commands |
| `/dashboard/users` | Admin | User management |
| `/dashboard/profile` | All | Change password / change PIN |

---

## Installation

### Quick Start (from GitHub — no source required)

The GitHub repo ships with a **pre-built, obfuscated** `dist/` and compiled
dashboard in `public/`. You only need Node.js and npm — no TypeScript, no build step.

```bash
# 1. Clone
git clone https://github.com/Exocore-Organization/SypherAI
cd SypherAI

# 2. Install runtime dependencies
npm install

# 3. Configure
cp owner.example.json owner.json
#    → edit owner.json with your email and a strong password (first-boot only)
#    → edit settings.json with your prefix, admin IDs, etc.

# 4. Set your bot tokens in a .env file
cp .env.example .env   # then fill in your tokens

# 5. Run
npm start
```

Dashboard will be at `http://localhost:5000`.
On first boot, the admin account is created from `owner.json` and that file is
then encrypted automatically. After first boot, change your password via the
Profile page — you can delete `owner.json` if you want.

### Build scripts (for the repo owner only)

| Command | Description |
|---------|-------------|
| `npm run dev` | Build TypeScript → obfuscate → start server |
| `npm run build` | TypeScript compile only (`tsc && tsc-alias`) |
| `npm run obfuscate` | Obfuscate compiled `dist/` in place |
| `npm run build:dashboard` | Build React dashboard → `public/` |
| `bash scripts/prepare-release.sh` | **One-time:** untrack source files from git before first push |

---

## Configuration

### Environment variables (`.env`)

```env
# Required
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/sypherai

# Bot tokens (or set via dashboard)
TELEGRAM_TOKEN=your_telegram_token
DISCORD_TOKEN=your_discord_token
DISCORD_CLIENT_ID=your_discord_client_id

# Security (strongly recommended in production)
JWT_SECRET=your_strong_jwt_secret_here
SYPHER_SECRET=your_strong_encryption_key_here

# Dashboard
DASHBOARD_PORT=5000
```

### `owner.json` (edit before first boot)

```json
{
  "ownerName":     "Your Name",
  "ownerEmail":    "you@example.com",
  "ownerPassword": "your_secure_password"
}
```

> After first boot, this file is encrypted automatically. Change credentials via the Profile page.

### `settings.json`

```json
{
  "bot-info":    { "PREFIX": "/", "BOTNAME": "Sypher" },
  "bot-config":  { "MAINTENANCE": false, "ANTINSFW": true },
  "bot-handler": { "ADMINISTRATOR": ["your_id_here"] }
}
```

---

## Command Layout

Every command is a single `.ts` file exporting a default object:

```ts
import type { SypherAI } from "@sypher/types";

const command: SypherAI.Command = {
  name:        "hello",
  role:        0,             // 0 = everyone
  usage:       "[hello]",
  author:      "Your Name",
  aliases:     ["hi", "hey"],
  cooldowns:   5,             // seconds
  description: "Greets the user.",
  category:    "utility",

  config: {
    maintenance: false,
    usePrefix:   true,
    limiter: { isLimit: false, limitUsage: 0, time: 0 },
  },

  async onCall({ response, args, bot, msg, api, event }) {
    await response.send(`
      <title>Hello</title>
      <msg>Hello, world! Args: ${args.join(", ")}</msg>
    `);
  },
};

export default command;
```

### Command placement

| Folder | When to use |
|--------|-------------|
| `sypher/modules/commands/global/` | Works on all platforms |
| `sypher/modules/commands/telegram/ts/` | Telegram-only |
| `sypher/modules/commands/discord/ts/` | Discord-only |
| `sypher/modules/commands/fca/ts/` | Facebook Messenger only |
| `sypher/modules/commands/pagebot/ts/` | Pagebot only |

---

## Response API

The `response` object in `onCall` is a unified abstraction over all platforms:

```ts
// Send a message
await response.send("Hello!");

// Reply to the triggering message
await response.reply("Pong! 🏓");

// Send a photo
await response.sendPhoto("https://example.com/image.jpg", "Caption text");
```

All three methods automatically parse markup tags before sending.

---

## Markup Tags

SypherAI supports custom XML-like tags in all outgoing messages:

```ts
await response.send(`
  <title>Status Report</title>
  <photo src="https://example.com/chart.png">Performance chart</photo>
  <msg>All systems operational.</msg>
  <code>
uptime : 4h 32m
memory : 512 MB
  </code>
`);
```

| Tag | Output (Telegram) | Output (Facebook) |
|-----|-------------------|-------------------|
| `<title>…</title>` | `<b>[ … ]</b>` | `[ … ]` |
| `<msg>…</msg>` | plain text | plain text |
| `<code>…</code>` | `<pre>…</pre>` | ` ``` ` fences |
| `<photo src="…">cap</photo>` | `sendPhoto()` | `sendMessage({ url })` |
| `<fonts name="…">…</fonts>` | font hint for canvas | font hint for canvas |

---

## File Structure

```
/
├── source/                 # Framework core (TypeScript)
│   ├── controls/web/       # Express API + encryption + typed globals
│   └── dashboard/          # React + Vite dashboard
├── sypher/modules/         # Your bot commands and trolls
├── docs/features/          # Full feature documentation
├── dist/                   # Compiled + obfuscated output (git-ignored)
├── public/                 # Built dashboard (git-ignored)
├── settings.json           # Runtime config
├── owner.json              # Encrypted owner credentials
├── pin.json                # Encrypted dashboard PIN
└── LICENSE                 # Proprietary license
```

> See [`docs/directory.md`](./docs/directory.md) for the complete directory map
> and [`docs/features/`](./docs/features/) for in-depth documentation on every feature.

---

## Credits

<table>
  <tr>
    <td align="center">
      <strong>Francis Loyd Raval</strong><br/>
      <em>Original Author & Lead Developer</em><br/>
      <a href="https://github.com/itsmehoshino">@itsmehoshino</a>
    </td>
    <td align="center">
      <strong>Johnsteve Costaños</strong><br/>
      <em>Contributor — Choru Official</em><br/>
      <a href="https://github.com/ChoruOfficial">@ChoruOfficial</a>
    </td>
  </tr>
</table>

<br/>

<div align="center">

**Exocore Organization**

[![Exocore](https://img.shields.io/badge/GitHub-Exocore--Organization-181717?style=for-the-badge&logo=github)](https://github.com/Exocore-Organization)

*Building next-generation open-source tools.*

</div>

---

**Facebook:** [Francis Loyd Raval](https://www.facebook.com/mannamedfrancis) ·
**Discord:** [Join Community](https://discord.gg/5P56MTm8) ·
**Messenger:** [Join Group](https://m.me/j/AbZXcn8lIkd2YSOj/)

---

## License

This project is proprietary software.
Copyright © 2025 [Francis Loyd Raval](https://github.com/itsmehoshino) / [Exocore Organization](https://github.com/Exocore-Organization).

See [`LICENSE`](./LICENSE) for full terms.
Unauthorized copying, modification, or redistribution is strictly prohibited.

---

<div align="center">
<sub>SypherAI v3 · Exocore Organization · 2025</sub>
</div>
