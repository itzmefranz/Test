# Web Dashboard

SypherAI V3 ships a full React + Vite dashboard that runs on **port 5000**
alongside the Express API server. The dashboard is built once with
`npm run build:dashboard` and served as static files by Express from `public/`.

---

## Auth stages

The app has three sequential auth stages. The user cannot skip any of them.

```
Stage 1: pin    → SecurityPanel  (/security)
Stage 2: login  → Login          (/login)
Stage 3: ready  → Dashboard/*    (/dashboard/...)
```

Stage is stored in IndexedDB (`pin_verified`, `jwt_token`, `user_email`, `user_role`).
On page load, `App.tsx` reads IndexedDB and routes to the correct stage automatically.

---

## Pages

### `/security` — PIN Screen

The first thing any visitor sees. Requires the current access PIN (4–12 digits).

- Verified against `pin.json` via `POST /api/security/verify`
- On success, writes `pin_verified: true` to IndexedDB and advances to login
- PIN is stored encrypted on disk — see [security.md](./security.md)

### `/login` — Login

Email + password form. On success:
- Stores JWT, email, and role in both `localStorage` and IndexedDB
- Advances stage to `"ready"` and redirects to `/dashboard`

### `/register` — Create Account

Self-registration form visible after passing the PIN screen.
- Calls `POST /api/auth/register`
- Accounts are created with `role: "user"` — only admins can elevate roles
- Registration requires a valid PIN first (the PIN is the "invite gate")

### `/forgot-password` — Password Reset

Resets any account's password by email without authentication. Intended for
local/self-hosted use only — there is no email verification step.

### `/dashboard` — Home

System stats dashboard:
- Memory, disk, CPU usage gauges
- Server uptime and Node.js version
- Bot platform status cards (Telegram, Discord, FCA, Pagebot)
- Loaded command count

### `/dashboard/discord` — Discord Bot

- Bot info card (username, tag, avatar, guild count)
- Token management (save, reveal, status)
- Settings editor (prefix, display name, bio, auto-rename)
- Apply Name button — pushes display name to all guilds
- User lookup (stalk by Discord ID)
- Invite link generator (OAuth2 URL with full permissions)

### `/dashboard/telegram` — Telegram Bot

- Bot info card (username, ID, inline query support)
- Token management (save, reveal, status)
- Settings editor (prefix, display name, bio, auto-rename)
- Apply Name button — calls `setMyName` + `setMyDescription`
- User/group lookup (stalk by @username or ID)
- Groups manager — list all known groups, leave any group

### `/dashboard/fca` — Facebook Messenger Bot

- Cookie/appState management (save, status)
- Bot info card (UID and profile data)
- Settings editor

### `/dashboard/pagebot` — Pagebot (FB Pages / Instagram)

- Webhook configuration (URL + verify token)
- Bot status card
- Pagebot stalk (lookup Facebook user by PSID)

### `/dashboard/commands` — Commands *(admin only)*

- List all loaded commands with metadata (name, category, author, cooldown, aliases)
- Toggle maintenance mode per command
- Edit cooldown and description inline
- Create custom commands — stored in `custom-commands.json`, loaded at startup
- Delete custom commands (Dashboard-authored commands only)

### `/dashboard/users` — Users *(admin only)*

- List all registered dashboard accounts (email, role, created date)
- Create new accounts directly (admin bypass — no PIN required)
- Delete accounts (cannot delete your own)

### `/dashboard/profile` — Profile *(all users)*

- **Change Password** — requires current password; issues a fresh JWT so the
  session stays alive after the change
- **Change PIN** *(admin only)* — updates `pin.json`; 4–12 digit numeric PIN

---

## Role system

| Role | Access |
|------|--------|
| `admin` | All pages + all API endpoints |
| `user` | Dashboard, bot pages, profile — no Users/Commands management |

Role is encoded in the JWT and mirrored to localStorage (`sypher_role`) and
IndexedDB (`user_role`) on login.

The owner account (bootstrapped from `owner.json` on first boot) always gets
`role: "admin"`. Subsequent restarts never downgrade or overwrite a changed password.

---

## Navigation

The sidebar always shows:

- **Overview** — Dashboard home
- **Platforms** — Discord, Telegram, FCA, Pagebot (with live online/offline dots)
- **Settings** (admin only) — Commands, Users
- **Profile** — Change password / PIN (bottom of sidebar, all users)
- **Sign Out** — Clears JWT + IndexedDB, returns to PIN screen

---

## Design system

The dashboard uses a custom macOS Sequoia-inspired design system (`global.css`).

| Token | Purpose |
|-------|---------|
| `--bg` | Page background |
| `--bg-2` | Card / input background |
| `--border` | Dividers and input borders |
| `--text` | Primary text |
| `--text-2` | Secondary text |
| `--text-3` | Muted / placeholder text |
| `--accent` | Primary blue accent |

Dark and light modes are supported via a `ThemeContext` toggle in the titlebar.
The preference is persisted to `localStorage`.

---

## Frontend API client (`source/dashboard/src/api.ts`)

All HTTP calls go through the typed client. Key exports:

| Function | Description |
|----------|-------------|
| `login(email, pass)` | POST login, stores JWT + role |
| `registerAccount(email, pass)` | POST self-register |
| `logout()` | Clears localStorage + IndexedDB |
| `changeMyPassword(current, next)` | PATCH own password, refreshes JWT |
| `changePin(pin)` | PATCH dashboard entry PIN (admin) |
| `getStats()` | System stats |
| `getBotStatus()` | Online/offline for each platform |
| `getDiscordInfo()` | Discord bot details |
| `getTelegramInfo()` | Telegram bot details |
| `getFcaInfo()` | FCA bot details |
| `getPagebotInfo()` | Pagebot details |
| `saveTelegramToken(token)` | Save Telegram bot token |
| `saveDiscordToken(token, clientId?)` | Save Discord bot token |
| `saveFCACookies(cookies)` | Save FCA appState cookies |
| `savePagebotWebhook(url, verifyToken?)` | Save Pagebot webhook config |
| `getTokenStatus(platform)` | Token exists + masked preview |
| `revealToken(platform)` | Full token reveal |
| `getBotSettings(platform)` | Per-platform display settings |
| `saveBotSettings(platform, settings)` | Save display settings |
| `applyBotName(platform)` | Push display name to live bot |
| `discordStalk(id)` | Lookup Discord user by ID |
| `discordInvite()` | Get OAuth2 invite URL |
| `telegramStalk(query)` | Lookup Telegram user/group |
| `telegramJoinGC(link)` | Resolve group info by link |
| `pagebotStalk(psid)` | Lookup Facebook user by PSID |
| `getTelegramGroups()` | List known Telegram groups |
| `leaveGC(chatId)` | Leave a Telegram group |
| `listCommands()` | All loaded commands |
| `patchCommand(name, patch)` | Edit cooldown / maintenance |
| `createCommand(data)` | Create custom command |
| `deleteCommand(name)` | Delete custom command |
| `listUsers()` | All dashboard accounts (admin) |
| `createUser(email, pass)` | Create account (admin) |
| `deleteUser(email)` | Delete account (admin) |
| `isAdmin()` | True if current user is admin |
| `getEmail()` | Current user's email |

---

## Build & dev

```bash
# Build dashboard (production — outputs to /public/)
npm run build:dashboard

# Dev server with HMR (port 5000, proxies /api to Express)
cd source/dashboard && npm run dev

# Full backend + dashboard build then start
npm run dev
```
