# Platform Login & Routing

SypherAI supports four messaging platforms through a unified listener pipeline.
Each platform has its own login handler that authenticates the bot and wires
events into the shared command dispatcher.

---

## Supported platforms

| Platform | Status | Login file |
|----------|--------|------------|
| Telegram | ✅ Active | `source/controls/login/telegram.ts` |
| Discord | ✅ Active | `source/controls/login/discord.ts` |
| Facebook Messenger (FCA) | ⚠️ Maintenance | `source/controls/login/fca.ts` |
| Pagebot (FB Pages / Instagram) | 🚧 Scaffold | `source/controls/login/pagebot.ts` |

---

## Telegram

### Setup

Provide the token through any of these (checked in order):

1. `TELEGRAM_TOKEN` environment variable
2. `TOKEN` environment variable
3. Saved in `bot-creds.json` via the dashboard → `POST /api/bots/telegram/token`

### How it works

1. `Telegram()` creates a `TelegramBot` instance in polling mode
2. On connect, calls `getMe()` and stores the result in `globalThis.telegramBotInfo`
3. Sets `globalThis.botStatus.telegram = true`
4. Calls `listener({ bot })` to wire platform events
5. `listener.ts` registers a `"message"` handler on the bot
6. Every message is forwarded to the command dispatcher (`command.ts`)
7. The dispatcher strips the prefix, looks up the command, builds a `Response`,
   and calls `cmd.onCall({ response, args, bot, msg })`

`listener.ts` also tracks group messages — when a message arrives from a group
chat, the group metadata is upserted in `telegram-groups.json`.

### Clean shutdown

`SIGINT` and `SIGTERM` signals call `bot.stopPolling()` before exiting.

### Ghost instance prevention

`killOldInstances()` runs before starting the polling loop — it scans `ps aux`
for stale Node processes and kills them to prevent `409 Conflict` errors.

---

## Discord

### Setup

Provide the token through any of these:

1. `DISCORD_TOKEN` environment variable
2. `DISCORD_CLIENT_ID` environment variable (needed for invite URL generation)
3. Saved via the dashboard → `POST /api/bots/discord/token`

### How it works

1. `Discord()` creates a `discord.js` `Client` with message content intents
2. On `"ready"`, stores the client in `globalThis.discordClient`
3. Sets `globalThis.botStatus.discord = true`
4. `"messageCreate"` events are forwarded to the shared dispatcher

### Dashboard features enabled by Discord connection

- Info card (username, tag, avatar, guild count)
- Apply name (renames bot in all guilds)
- User stalk (lookup by Discord ID)
- Invite URL generator (OAuth2 with full permissions)

---

## Facebook Messenger (FCA)

> ⚠️ Currently under maintenance — the underlying `fca-unofficial` library
> has compatibility issues. Migration to `axera-fca` is in progress.

### Setup

Create a `botstate.json` at the project root with your Facebook session cookies
(appState), or set `STATE` environment variable to the JSON string.

Cookies can also be saved via the dashboard → `POST /api/bots/fca/cookies`.

### How it works

1. `fca.ts` reads `botstate.json` (or `STATE` env var)
2. `fca-unofficial` authenticates and returns an `api` object
3. Updated appState is written back to `botstate.json`
4. `api.listenMqtt()` starts the event loop
5. Each `"message"` / `"message_reply"` event is forwarded to `listener()`
6. The dispatcher calls `cmd.onCall({ response, args, api, event })`

---

## Pagebot (FB Pages / Instagram)

Pagebot uses a webhook-based model rather than a persistent connection.

### Setup

1. Set `PAGEBOT_PAGE_TOKEN` environment variable, or save the token via
   `POST /api/bots/pagebot/webhook` in the dashboard
2. Configure your Facebook App webhook to point to your server

### Dashboard features

- Webhook URL + verify token configuration
- Pagebot stalk (lookup users by PSID via Graph API)

---

## Unified listener pipeline

Regardless of platform, all events flow through the same chain:

```
Platform login handler
        │
        ▼
  listener.ts        ← receives { bot } or { api, event }
        │             ← also records Telegram group metadata
        ▼
  command.ts         ← strips prefix, resolves command name
        │
        ▼
  Response (chat.ts) ← platform-aware send/reply/sendPhoto
        │
        ▼
  cmd.onCall()       ← your command code
```

Commands are completely platform-agnostic — a command written for Telegram
works on Discord and Facebook without changes, as long as it only uses
`response.send()`, `response.reply()`, `response.sendPhoto()`, and markup tags.

---

## Bot runtime globals

Login handlers set runtime globals that the API server reads:

| Global | Set by | Type |
|--------|--------|------|
| `globalThis.telegramBot` | `telegram.ts` | `TelegramBot` instance |
| `globalThis.telegramBotInfo` | `telegram.ts` | `{ id, username, first_name, … }` |
| `globalThis.discordClient` | `discord.ts` | `discord.js Client` |
| `globalThis.fcaBotInfo` | `fca.ts` | FCA profile object |
| `globalThis.pagebotToken` | `pagebot.ts` | Page access token string |
| `globalThis.botStatus` | All login handlers | `{ telegram, discord, fca, pagebot }` |

Access these through typed accessors — never cast `globalThis` directly:

```ts
import { getTelegramBot, getDiscordClient, getBotStatus } from "./globals";

const bot    = getTelegramBot();   // TelegramBot | undefined
const client = getDiscordClient(); // Client | undefined
const status = getBotStatus();     // { telegram?: boolean, discord?: boolean, … }
```

---

## Environment variables

| Variable | Platform | Required |
|----------|----------|----------|
| `TELEGRAM_TOKEN` or `TOKEN` | Telegram | Yes (or set via dashboard) |
| `DISCORD_TOKEN` | Discord | Yes (or set via dashboard) |
| `DISCORD_CLIENT_ID` | Discord | For invite URL generation |
| `STATE` | Facebook | If no `botstate.json` |
| `PAGEBOT_PAGE_TOKEN` | Pagebot | Yes |
| `MONGO_URI` | All | Yes (for GlobalDB) |
| `JWT_SECRET` | Dashboard | Recommended in production |
| `SYPHER_SECRET` | Dashboard | Recommended in production (encryption key) |
