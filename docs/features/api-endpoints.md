# REST API Reference

The Express server runs on **port 5000** and serves both the REST API (under
`/api/`) and the built React dashboard as static files.

All protected endpoints require `Authorization: Bearer <token>` in the request
header. Admin-only endpoints additionally require `role: "admin"` in the JWT.

---

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/login` | None | Login — returns JWT |
| `POST` | `/api/auth/register` | None | Self-register (creates `user` role) |
| `POST` | `/api/auth/forgot-password` | None | Reset any account's password |
| `PATCH` | `/api/auth/me/password` | Bearer | Change own password — returns new JWT |

---

## Security / PIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/security/verify` | None | Verify the dashboard entry PIN |
| `PATCH` | `/api/security/pin` | Bearer + Admin | Change the entry PIN |

---

## Stats

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/stats` | Bearer | Memory, disk, CPU, uptime, command count, bot status |

Response shape:
```ts
{
  memory:   { total: number; used: number; free: number };
  disk:     { total: number; used: number };
  cpu:      number;       // percent, e.g. 12.3
  uptime:   number;       // seconds
  commands: number;       // loaded command count
  bots:     { telegram?: boolean; discord?: boolean; fca?: boolean; pagebot?: boolean };
  node:     string;       // e.g. "v20.11.0"
  platform: string;       // e.g. "linux"
}
```

---

## Bot Status

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/bots/status` | Bearer | Online/offline flags for all platforms |

---

## Bot Info

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/bots/discord/info` | Bearer | Discord bot details (username, guilds, avatar) |
| `GET` | `/api/bots/telegram/info` | Bearer | Telegram bot details (username, ID, flags) |
| `GET` | `/api/bots/fca/info` | Bearer | FCA bot profile (UID, etc.) |
| `GET` | `/api/bots/pagebot/info` | Bearer | Pagebot status + webhook URL |

---

## Bot Settings

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/bots/settings/:platform` | Bearer | Get display settings for a platform |
| `POST` | `/api/bots/settings/:platform` | Bearer | Save display settings for a platform |
| `POST` | `/api/bots/telegram/applyname` | Bearer | Push name + bio to live Telegram bot |
| `POST` | `/api/bots/discord/applyname` | Bearer | Push nickname to all Discord guilds |

Settings shape (per platform):
```ts
{
  prefix:     string;   // command prefix, e.g. "/"
  botName:    string;   // display name
  botFix:     string;   // suffix appended to name, e.g. "v3"
  bio:        string;   // bot description / bio
  autoRename: boolean;  // apply name automatically on connect
}
```

---

## Bot Credentials (Tokens)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/bots/telegram/token` | Bearer | Save Telegram bot token |
| `POST` | `/api/bots/discord/token` | Bearer | Save Discord token + optional client ID |
| `POST` | `/api/bots/fca/cookies` | Bearer | Save FCA appState cookie string |
| `POST` | `/api/bots/pagebot/webhook` | Bearer | Save Pagebot webhook URL + verify token |
| `GET` | `/api/bots/telegram/token-status` | Bearer | Token exists + masked preview |
| `GET` | `/api/bots/discord/token-status` | Bearer | Token exists + masked preview + client ID |
| `GET` | `/api/bots/telegram/token-reveal` | Bearer | Full token (unmasked) |
| `GET` | `/api/bots/discord/token-reveal` | Bearer | Full token + client ID (unmasked) |
| `GET` | `/api/bots/fca/cookie-status` | Bearer | Cookie exists + masked preview |

---

## Stalk / Lookup

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/bots/discord/stalk/:id` | Bearer | Lookup Discord user by ID |
| `GET` | `/api/bots/discord/invite` | Bearer | Generate Discord OAuth2 invite URL |
| `GET` | `/api/bots/telegram/stalk/:query` | Bearer | Lookup Telegram user/group by @username or ID |
| `GET` | `/api/bots/pagebot/stalk/:psid` | Bearer | Lookup Facebook user by PSID |

### Discord stalk response
```ts
{
  id: string; username: string; tag: string; displayName: string;
  avatar: string | null; bot: boolean; createdAt: string | null;
  flags: string[];
}
```

### Telegram stalk response
```ts
{
  id: number; type: string; username: string | null;
  firstName: string | null; lastName: string | null;
  bio: string | null; photo: string | null;
}
```

---

## Telegram Groups

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/bots/telegram/groups` | Bearer | List all known groups (sorted by last seen) |
| `POST` | `/api/bots/telegram/leave-gc` | Bearer | Leave a group by chatId |
| `POST` | `/api/bots/telegram/join-gc` | Bearer | Resolve group info by link / @username |

Groups are automatically tracked by `listener.ts` whenever the bot receives
a message in a group chat. The data is persisted in `telegram-groups.json`.

### Group record shape
```ts
{
  chatId:   number;
  title:    string;
  type:     string;          // "group" | "supergroup" | "channel"
  username: string | null;
  lastSeen: string;          // ISO timestamp
  addedAt:  string;          // ISO timestamp
}
```

### Join GC response (public group)
```ts
{
  type:        "public";
  chatId:      number;
  title:       string;
  username:    string | null;
  chatType:    string;
  memberCount: number | null;
  photo:       string | null;
  joinLink:    string;
  addBotLink:  string | null;
}
```

### Join GC response (private invite link)
```ts
{
  type:       "private_invite";
  link:       string;
  addBotLink: string | null;
}
```

---

## Commands Management

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/commands` | Bearer | List all loaded commands |
| `PATCH` | `/api/commands/:name` | Bearer | Edit maintenance, cooldown, description |
| `POST` | `/api/commands` | Bearer + Admin | Create a custom command |
| `DELETE` | `/api/commands/:name` | Bearer + Admin | Delete a custom command |

Only commands with `author: "Dashboard"` can be deleted via the API.

### Custom command creation body
```ts
{
  name:        string;    // alphanumeric + underscore only
  description: string;
  category?:   string;    // defaults to "custom"
  aliases?:    string[];
  cooldowns?:  number;    // seconds
  reply:       string;    // the text the bot sends when this command is triggered
}
```

Custom commands are persisted to `custom-commands.json` and reloaded at
startup (after a 3-second delay to let bots connect first).

---

## User Management *(admin only)*

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/users` | Bearer + Admin | List all accounts |
| `POST` | `/api/users` | Bearer + Admin | Create account (role: user) |
| `DELETE` | `/api/users/:email` | Bearer + Admin | Delete account |

---

## Error responses

All endpoints return JSON error objects:

```json
{ "error": "Human-readable description" }
```

| Status | Meaning |
|--------|---------|
| `400` | Bad request — missing or invalid body fields |
| `401` | Unauthorized — bad/expired token or wrong PIN/password |
| `403` | Forbidden — correct token but insufficient role |
| `404` | Not found — resource doesn't exist |
| `409` | Conflict — resource already exists (e.g. duplicate email) |
| `500` | Server error — operation failed on the bot side |
| `503` | Service unavailable — bot not connected |
