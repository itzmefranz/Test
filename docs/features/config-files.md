# Config Files Reference

Every JSON file that SypherAI reads or writes, with full field-by-field documentation.

---

## Overview

| File | Ships with project | Encrypted | Written by |
|------|--------------------|-----------|------------|
| `settings.json` | ✅ Yes | No | You (manual) |
| `bot-settings.json` | ✅ Yes (defaults) | No | Dashboard |
| `owner.json` | ✅ Yes | **Yes** (AES-256-GCM) | You + dashboard |
| `pin.json` | Auto-created on first boot | **Yes** (AES-256-GCM) | Dashboard |
| `botstate.json` | No — you create it | No | Facebook login handler |
| `bot-creds.json` | No — auto-created | No | Dashboard |
| `custom-commands.json` | No — auto-created | No | Dashboard |
| `telegram-groups.json` | No — auto-created | No | `listener.ts` |

---

## `settings.json`

The legacy runtime configuration. This is the one you edit manually before
first boot. Fields here pre-date the dashboard and some are partially superseded
by `bot-settings.json` and `bot-creds.json`.

```json
{
  "bot-info": {
    "PREFIX":    "/",
    "SUBPREFIX": ["", ""],
    "BOTNAME":   "Sypher",
    "USERNAME":  "@officialsypherbot",
    "NOTE":      "..."
  },
  "bot-developer": {
    "DEVELOPERS":  ["@itzmefranz", "@ChoruOfficial"],
    "DEVELOPERID": ["", ""],
    "NOTE":        "..."
  },
  "bot-handler": {
    "ADMINISTRATOR": ["", ""],
    "MODERATOR":     ["", ""],
    "NOTE":          "..."
  },
  "bot-config": {
    "MAINTENANCE": false,
    "TROLLMODE":   false,
    "ANTITHEFT":   false,
    "ANTINSFW":    true,
    "NOTE":        "..."
  },
  "bot-token": {
    "TELEGRAM": "",
    "WHATSAPP": "",
    "DISCORD":  "",
    "NOTE":     "..."
  }
}
```

### Field reference

#### `bot-info`

| Field | Type | Description |
|-------|------|-------------|
| `PREFIX` | string | Default command prefix (e.g. `/`) |
| `SUBPREFIX` | string[] | Secondary prefixes (experimental) |
| `BOTNAME` | string | Display name of the bot |
| `USERNAME` | string | Bot @username (Telegram) |

> `BOTNAME` and `PREFIX` are superseded by `bot-settings.json` when using the
> dashboard. The dashboard values take priority if `bot-settings.json` exists.

#### `bot-developer`

| Field | Type | Description |
|-------|------|-------------|
| `DEVELOPERS` | string[] | Developer @usernames (Telegram) |
| `DEVELOPERID` | string[] | Developer platform IDs |

#### `bot-handler`

| Field | Type | Description |
|-------|------|-------------|
| `ADMINISTRATOR` | string[] | Admin platform IDs (elevated permissions) |
| `MODERATOR` | string[] | Moderator platform IDs |

#### `bot-config`

| Field | Type | Description |
|-------|------|-------------|
| `MAINTENANCE` | boolean | Global maintenance mode — disables all commands |
| `TROLLMODE` | boolean | Enables troll module responses |
| `ANTITHEFT` | boolean | Detects and blocks command cloning |
| `ANTINSFW` | boolean | Blocks NSFW content in commands |

#### `bot-token`

| Field | Type | Description |
|-------|------|-------------|
| `TELEGRAM` | string | Telegram bot token (prefer `TELEGRAM_TOKEN` env var or dashboard) |
| `WHATSAPP` | string | WhatsApp token (not yet implemented) |
| `DISCORD` | string | Discord bot token (prefer `DISCORD_TOKEN` env var or dashboard) |

> **Recommendation:** Leave `bot-token` fields empty and use environment
> variables or the dashboard token manager instead. Token priority order:
> `env var` → `bot-creds.json` (dashboard) → `settings.json` (legacy fallback)

---

## `bot-settings.json`

Per-platform display settings. Created and updated by the dashboard's Settings
editor. The defaults are written on first save.

```json
{
  "discord": {
    "prefix":     "/",
    "botName":    "Sypher",
    "botFix":     "v3",
    "bio":        "SypherAI — Multi-platform bot",
    "autoRename": true
  },
  "telegram": {
    "prefix":     "/",
    "botName":    "Sypher",
    "botFix":     "v3",
    "bio":        "SypherAI — Multi-platform bot",
    "autoRename": true
  },
  "fca": { ... },
  "pagebot": { ... }
}
```

### Field reference (per platform: `discord`, `telegram`, `fca`, `pagebot`)

| Field | Type | Description |
|-------|------|-------------|
| `prefix` | string | Command prefix for this platform |
| `botName` | string | Primary display name |
| `botFix` | string | Suffix appended to name — shown as `{botName} - {botFix}` |
| `bio` | string | Bot description / bio text |
| `autoRename` | boolean | Automatically apply name on bot connect |

The combined display name is always `{botName} - {botFix}` (e.g. `Sypher - v3`).

**Dashboard endpoints:**
- `GET /api/bots/settings/:platform` — read
- `POST /api/bots/settings/:platform` — write
- `POST /api/bots/telegram/applyname` — push name + bio to live Telegram bot
- `POST /api/bots/discord/applyname` — push nickname to all Discord guilds

---

## `owner.json`

Master owner credentials. **Encrypted at rest** — the file on disk is an
AES-256-GCM envelope, never plaintext.

Decrypted shape:

```json
{
  "ownerName":     "Administrator",
  "ownerEmail":    "admin@sypher.ai",
  "ownerPassword": "admin123"
}
```

| Field | Description |
|-------|-------------|
| `ownerName` | Display name (informational only) |
| `ownerEmail` | Email used to bootstrap the admin dashboard account |
| `ownerPassword` | Password used on first boot to create the admin account |

### How it's used

On every server start, `bootstrapOwner()` runs:

- **First boot** (no matching user in `.dashboard-users.json`): creates the
  admin account with a bcrypt hash of `ownerPassword`
- **Subsequent boots**: only ensures `role: "admin"`. Password is never overwritten.

After first boot, you can safely change the admin password via the dashboard
Profile page — the new password survives restarts. The dashboard also keeps
`owner.json` in sync (re-encrypted) when the admin changes their password.

**Edit this file before first boot** to set your real email and a strong password.
After first boot, use the dashboard Profile page instead.

---

## `pin.json`

Dashboard entry PIN. **Encrypted at rest** — same AES-256-GCM format as `owner.json`.

Decrypted shape:

```json
{
  "accessCode": "258080"
}
```

| Field | Description |
|-------|-------------|
| `accessCode` | 4–12 digit numeric PIN shown on the SecurityPanel screen |

This file is auto-created on first boot by migrating the `accessCode` field
out of the old `owner.json` format. If the server starts and `pin.json` does
not exist, it falls back to the `accessCode` field in `owner.json`, then to
the built-in default `"2580"`.

Change the PIN via the dashboard Profile page (admin only) —
`PATCH /api/security/pin`.

---

## `botstate.json`

Facebook Messenger session cookies (appState). Written by the FCA login handler
after a successful Facebook login.

```json
[
  { "key": "c_user", "value": "...", "domain": ".facebook.com", ... },
  { "key": "xs",     "value": "...", "domain": ".facebook.com", ... },
  ...
]
```

> ⚠️ **Never commit this file.** It contains your Facebook session and gives
> full access to the account. It is listed in `.gitignore`.

Alternatively, set the `STATE` environment variable to the JSON string of the
appState to avoid keeping the file on disk at all.

---

## `bot-creds.json`

Bot tokens saved through the dashboard. Auto-created when you first save a
token via the dashboard. **Not encrypted** — keep this file out of version control.

```json
{
  "telegram":        "7xxxxxxxxx:AAF...",
  "discord":         "MTI...",
  "discordClientId": "1234567890",
  "fca":             "[{\"key\":\"c_user\",...}]",
  "pagebot":         "EAAG...",
  "pagebotVerify":   "my_verify_token"
}
```

| Field | Platform | Description |
|-------|----------|-------------|
| `telegram` | Telegram | Bot token from @BotFather |
| `discord` | Discord | Bot token from Discord Developer Portal |
| `discordClientId` | Discord | Application/client ID (for invite URL) |
| `fca` | Facebook | AppState JSON string (session cookies) |
| `pagebot` | Pagebot | Page access token from Facebook App |
| `pagebotVerify` | Pagebot | Webhook verify token |

Token priority at startup:

```
env var  →  bot-creds.json (dashboard)  →  settings.json (legacy)
```

**Dashboard endpoints:**
- `POST /api/bots/telegram/token`
- `POST /api/bots/discord/token`
- `POST /api/bots/fca/cookies`
- `POST /api/bots/pagebot/webhook`
- `GET /api/bots/:platform/token-status` — exists + masked preview
- `GET /api/bots/:platform/token-reveal` — full unmasked token

---

## `custom-commands.json`

Custom commands created via the dashboard Commands page. Auto-created on
first custom command save. Loaded at server startup (after a 3-second delay
to let bots connect first).

```json
[
  {
    "name":        "hello",
    "description": "Greets the user",
    "category":    "custom",
    "aliases":     ["hi", "hey"],
    "cooldowns":   5,
    "reply":       "Hello! I am SypherAI 👋"
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Command trigger word (lowercase, alphanumeric + `_`) |
| `description` | string | One-line description shown in command list |
| `category` | string | Category bucket (default: `"custom"`) |
| `aliases` | string[] | Alternative trigger words |
| `cooldowns` | number | Seconds between uses |
| `reply` | string | The text the bot sends (supports markup tags) |

Custom commands are registered into `Sypher.commands` alongside code-defined
commands. They show up in the Commands page with `author: "Dashboard"` and can
be deleted via the dashboard. Code-defined commands cannot be deleted via the
dashboard.

**Dashboard endpoints:**
- `GET /api/commands` — list all
- `POST /api/commands` — create (admin only)
- `DELETE /api/commands/:name` — delete (admin only, Dashboard-authored only)

---

## `telegram-groups.json`

All Telegram group chats the bot has seen. Auto-created and updated by
`listener.ts` whenever the bot receives a message in a group. Never needs
manual editing.

```json
{
  "-1001234567890": {
    "chatId":   -1001234567890,
    "title":    "My Group",
    "type":     "supergroup",
    "username": "mygroupusername",
    "lastSeen": "2026-05-02T12:00:00.000Z",
    "addedAt":  "2026-04-01T08:30:00.000Z"
  },
  "-1009876543210": {
    "chatId":   -1009876543210,
    "title":    "Another Group",
    "type":     "group",
    "username": null,
    "lastSeen": "2026-05-01T18:45:00.000Z",
    "addedAt":  "2026-03-15T10:00:00.000Z"
  }
}
```

Keyed by `chatId` (as a string). Each record:

| Field | Type | Description |
|-------|------|-------------|
| `chatId` | number | Telegram chat ID (negative for groups) |
| `title` | string | Group display name |
| `type` | string | `"group"`, `"supergroup"`, or `"channel"` |
| `username` | string \| null | Public @username (or `null` for private groups) |
| `lastSeen` | string | ISO timestamp of the most recent message |
| `addedAt` | string | ISO timestamp when the group was first seen |

**Dashboard endpoints:**
- `GET /api/bots/telegram/groups` — returns array sorted by `lastSeen` descending
- `POST /api/bots/telegram/leave-gc` — leave a group by `chatId`

---

## `.dashboard-users.json`

Dashboard user accounts. Auto-created on first boot by `bootstrapOwner()`.
**Not encrypted** but passwords are bcrypt-hashed (never stored in plaintext).

```json
[
  {
    "email":        "admin@sypher.ai",
    "passwordHash": "$2b$10$...",
    "createdAt":    "2026-04-01T00:00:00.000Z",
    "role":         "admin",
    "creds": {}
  },
  {
    "email":        "user@example.com",
    "passwordHash": "$2b$10$...",
    "createdAt":    "2026-05-01T12:00:00.000Z",
    "role":         "user",
    "creds": {
      "telegram": "7xxxxxxxxx:AAF..."
    }
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| `email` | string | Login email |
| `passwordHash` | string | bcrypt hash (10 rounds) — never the raw password |
| `createdAt` | string | ISO timestamp of account creation |
| `role` | `"admin"` \| `"user"` | Permission level |
| `creds` | object | Per-user bot tokens (non-admin users only) |

> Keep this file out of version control. The bcrypt hashes are safe but
> the email list is personally identifiable.

---

## Summary: which file to edit for what

| Goal | File to edit |
|------|-------------|
| Change command prefix | `bot-settings.json` (or via dashboard Settings) |
| Change bot display name | `bot-settings.json` (or via dashboard Settings) |
| Add a developer / admin ID | `settings.json` → `bot-handler.ADMINISTRATOR` |
| Enable maintenance mode globally | `settings.json` → `bot-config.MAINTENANCE: true` |
| Set Telegram token before first boot | `settings.json` → `bot-token.TELEGRAM` (or env var) |
| Set admin email / password before first boot | `owner.json` (decrypted) |
| Change admin password after first boot | Dashboard Profile page |
| Change entry PIN | Dashboard Profile page (admin) |
| Add a custom bot command | Dashboard Commands page |
| Remove a Telegram group from tracking | Dashboard Telegram page → Leave Group |
