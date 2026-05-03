# SypherAI — Directory Reference

> Complete map of every directory and key file in the project.

---

## Root

```
/
├── axera-fca/          # Custom Facebook Messenger adapter (MQTT / E2EE) — in progress
├── fca-unofficial/     # Local fork of fca-unofficial used for FB login
├── fonts/              # Auto-downloaded font files (.ttf / .woff) — git-ignored
├── source/             # Core framework: types, adapters, controls, bootstrap + dashboard
├── sypher/             # Command & troll modules authored by bot developers
├── docs/               # Project documentation (you are here)
├── settings.json       # Runtime configuration (prefix, tokens, language, etc.)
├── owner.json          # Encrypted owner credentials (AES-256-GCM)
├── pin.json            # Encrypted dashboard entry PIN (AES-256-GCM)
├── bot-settings.json   # Per-platform display name / prefix / bio settings
├── bot-creds.json      # Encrypted bot tokens (Telegram, Discord, FCA, Pagebot)
├── botstate.json       # Facebook session appState — never commit this file
├── custom-commands.json# Dashboard-created custom commands (persisted)
├── telegram-groups.json# Groups the Telegram bot has seen (auto-updated)
└── package.json
```

---

## `source/` — Framework Core

```
source/
├── sypher.ts           # Entry point: bootstraps globals, calls server()
├── global.ts           # globalThis type augmentation (Sypher, log, etc.)
├── types.ts            # All shared TypeScript interfaces & namespaces
│
├── adaptor/            # Platform adapters and data-layer utilities
│   ├── database/
│   │   ├── globalDB.ts           # Public factory: GlobalDB("collection")
│   │   └── cass-mongo/
│   │       └── cass-mongo.ts     # CassMongo class + CassMongoManager singleton
│   │
│   ├── language/
│   │   └── getLanguage.ts        # Resolves active locale from settings/env
│   │
│   └── styler/
│       ├── autofonts/
│       │   ├── autofonts.ts      # Font manager: loadFonts, getFont, ensureFont
│       │   └── fonts/            # Legacy static font stubs (superseded by /fonts/)
│       └── canvas/
│           └── sypher-canvas.ts  # Image/canvas drawing helpers
│
├── controls/           # Runtime controls: logger, login handlers, dispatcher
│   ├── console/
│   │   ├── logger/
│   │   │   └── logger.ts         # log(category, message, theme?) — gradient logger
│   │   └── server.ts             # Startup orchestrator: banner → load → login
│   │
│   ├── login/
│   │   ├── login.ts              # Legacy monolithic login (Telegram + Facebook)
│   │   ├── discord.ts            # Discord login handler (discord.js Client)
│   │   ├── telegram.ts           # Telegram login handler
│   │   ├── fca.ts                # FCA / Facebook login handler
│   │   ├── pagebot.ts            # Pagebot (FB Page / Instagram) login
│   │   └── listener/
│   │       ├── listener.ts       # Bridges platform events → command dispatcher
│   │       │                     # Also tracks Telegram groups → telegram-groups.json
│   │       └── handler/
│   │           ├── command.ts    # Dispatcher: prefix check → command lookup → onCall
│   │           └── onChat/
│   │               └── chat.ts   # Response class (send / reply / sendPhoto)
│   │
│   ├── utils/
│   │   ├── utils.ts              # loadCommands() — scans & registers command files
│   │   └── messageParser.ts      # Tag parser: <title>, <code>, <fonts>, <photo>, <msg>
│   │
│   └── web/
│       ├── api.ts                # Express REST API server — port 5000
│       ├── globals.ts            # Typed accessors for all globalThis bot instances
│       └── crypto.ts             # AES-256-GCM encrypt/decrypt for config files
│
└── dashboard/          # React + Vite web dashboard (built to /public/)
    ├── package.json
    ├── vite.config.ts              # Vite config — serves on port 5000 in dev
    ├── tsconfig.json
    └── src/
        ├── App.tsx                 # Router + auth stage machine (pin / login / ready)
        ├── api.ts                  # Typed API client (all endpoints)
        ├── main.tsx
        ├── styles/
        │   └── global.css          # macOS Sequoia dark/light design system
        ├── context/
        │   └── ThemeContext.tsx    # Dark/light mode context provider
        ├── lib/
        │   └── db.ts               # IndexedDB helpers (dbGet, dbSet, dbClear, isTokenAlive)
        ├── components/
        │   └── DashboardLayout.tsx # Sidebar nav with live bot status dots
        └── pages/
            ├── SecurityPanel.tsx   # PIN entry screen (stage: "pin")
            ├── Login.tsx           # Email + password login
            ├── Register.tsx        # Self-registration (requires access PIN)
            ├── ForgotPassword.tsx  # Password reset
            ├── Dashboard.tsx       # Home: stats + platform cards
            ├── Users.tsx           # User management (admin only)
            ├── Commands.tsx        # Command list, toggle maintenance, custom commands (admin)
            ├── Profile.tsx         # Change own password + change PIN (admin)
            └── bots/
                ├── DiscordBot.tsx  # Discord bot page (info, settings, stalk, invite)
                ├── TelegramBot.tsx # Telegram bot page (info, settings, stalk, groups)
                ├── FCABot.tsx      # FCA bot page
                └── PagebotPage.tsx # Pagebot page (stalk, webhook config)
```

### Key files at a glance

| File | Purpose |
|------|---------|
| `source/sypher.ts` | Creates the `Sypher` singleton and calls `main()` |
| `source/types.ts` | Single source of truth for all shared types |
| `source/controls/console/logger/logger.ts` | Gradient-coloured terminal logger |
| `source/adaptor/database/globalDB.ts` | One-liner MongoDB collection factory |
| `source/controls/utils/messageParser.ts` | Parses `<title>`, `<code>`, `<msg>`, `<fonts>`, `<photo>` tags |
| `source/adaptor/styler/autofonts/autofonts.ts` | Downloads & registers fonts dynamically |
| `source/controls/web/api.ts` | Express REST API: auth, stats, bot credential endpoints |
| `source/controls/web/globals.ts` | Typed `getSypher()`, `getTelegramBot()`, etc. — no raw globalThis casts |
| `source/controls/web/crypto.ts` | AES-256-GCM encryption for owner.json and pin.json |
| `source/dashboard/` | Vite React dashboard (macOS Sequoia dark/light UI) |

---

## `sypher/` — Bot Modules

```
sypher/
└── modules/
    ├── commands/
    │   ├── global/         # Cross-platform commands (all platforms)
    │   ├── discord/
    │   │   ├── ts/         # Discord-only commands in standard TypeScript
    │   │   └── tsx/        # Discord-only commands using TSX/embed syntax
    │   ├── telegram/
    │   │   ├── ts/         # Telegram-only commands in standard TypeScript
    │   │   └── tsx/        # Telegram-only commands using TSX syntax
    │   ├── fca/
    │   │   ├── ts/         # Facebook Messenger (FCA) commands — TS
    │   │   └── tsx/        # Facebook Messenger (FCA) commands — TSX
    │   └── pagebot/
    │       ├── ts/         # Pagebot (FB Page / Instagram) commands — TS
    │       └── tsx/        # Pagebot commands — TSX
    │
    └── trolls/             # Passive event listeners (no prefix required)
```

---

## `axera-fca/` — Custom Facebook Adapter

A ground-up TypeScript rewrite of the Facebook Messenger API layer.
Intended to replace `fca-unofficial` once feature-complete.

```
axera-fca/src/
├── adapters/       # Async/callback bridge adapters
├── beta/           # Experimental features (MessageRegistry)
├── controllers/    # Public controller layer (getCurrentUserID, sendMessage)
├── core/           # Event bus, operation queue, session lifecycle
├── flows/          # Login flow helpers
├── http/           # HTTP/HTTPS client wrappers
├── state/          # Session state, vault, context stores
├── types/          # TypeScript types: fb.ts, mqtt.ts
└── utils/          # Cookies, presence, userAgent, helpers, logging
```

---

## `docs/` — Project Documentation

```
docs/
├── directory.md          # This file — full directory reference
└── features/
    ├── api-endpoints.md  # Complete REST API reference (all endpoints, shapes, auth)
    ├── auth.md           # Dashboard auth: roles, JWT, register, login flow
    ├── autofonts.md      # Font manager: loadFonts, getFont, ensureFont
    ├── commands.md       # Writing bot commands: template, fields, onCall ctx
    ├── config-files.md   # Every JSON config file — full field-by-field reference
    ├── dashboard.md      # Web dashboard: pages, navigation, design system
    ├── database.md       # GlobalDB usage guide with examples
    ├── globaldb.md       # GlobalDB complete method reference
    ├── logger.md         # Terminal logger: log(), themes, categories
    ├── parser.md         # parseMessage() standalone reference
    ├── platforms.md      # Platform login & routing (Telegram, Discord, FCA, Pagebot)
    ├── response.md       # Response API: send(), reply(), sendPhoto()
    ├── security.md       # Encrypted config files, PIN management, password change
    └── tags.md           # SypherAI markup tags: <title>, <msg>, <code>, <photo>, <fonts>
```

---

## Top-level Config Files

| File | Encrypted | Purpose |
|------|-----------|---------|
| `settings.json` | No | Runtime config: prefix, language, legacy tokens |
| `owner.json` | **Yes** (AES-256-GCM) | Owner name, email, and master password |
| `pin.json` | **Yes** (AES-256-GCM) | Dashboard entry access PIN (4–12 digits) |
| `bot-creds.json` | No | Saved bot tokens (Telegram, Discord, FCA, Pagebot) |
| `bot-settings.json` | No | Per-platform display name, prefix, bio |
| `custom-commands.json` | No | Dashboard-created custom command definitions |
| `telegram-groups.json` | No | Groups the Telegram bot has joined (auto-maintained) |
| `botstate.json` | No | Facebook session cookies — **never commit** |
| `.dashboard-users.json` | No (bcrypt hashed) | Dashboard user accounts with bcrypt password hashes |
| `.env` | No | `MONGO_URI`, secrets — **never commit** |

---

## Path Aliases (`tsconfig.json`)

| Alias | Resolves to |
|-------|-------------|
| `@sypher/types` | `source/types.ts` |
| `@sypher/logger` | `source/controls/console/logger/logger.ts` |
| `@sypher/login` | `source/controls/login/login.ts` |
| `@sypher/listener` | `source/controls/login/listener/listener.ts` |
| `@sypher/utils` | `source/controls/utils.ts` |
| `@sypher/server` | `source/controls/console/server.ts` |
| `@handler/command` | `source/controls/login/listener/handler/command.ts` |
| `@sypher/globalDB` | `source/adaptor/database/globalDB.ts` |
| `@sypher/autofonts` | `source/adaptor/styler/autofonts/autofonts.ts` |
| `@sypher/language` | `source/adaptor/language/getLanguage.ts` |
| `@sypher/messageParser` | `source/controls/utils/messageParser.ts` |
| `@sypher/webapi` | `source/controls/web/api.ts` |

---

## Workflow Commands

| Script | What it does |
|--------|-------------|
| `npm run dev` | TypeScript compile → start server (port 5000) |
| `npm run build` | `tsc && tsc-alias` — compile backend only |
| `npm run build:dashboard` | Vite build of React dashboard → `public/` |
| `npm start` | Run compiled JS directly |

> The Express API and the React dashboard both run on **port 5000** in production.
> In development, Vite proxies `/api` requests to the Express server.
