# Security & Encryption

SypherAI encrypts sensitive configuration files at rest using AES-256-GCM
and separates credentials from the access PIN into distinct files.

---

## Encrypted files

| File | Contents | Encrypted |
|------|----------|-----------|
| `owner.json` | `ownerName`, `ownerEmail`, `ownerPassword` | Yes — AES-256-GCM |
| `pin.json` | `accessCode` (dashboard entry PIN) | Yes — AES-256-GCM |

Both files store an **encrypted envelope** instead of plain JSON:

```json
{
  "iv":   "a3f1c2...",
  "tag":  "8e4d7b...",
  "data": "9c2a01..."
}
```

Any tool that tries to read these files directly will see only hex-encoded
ciphertext. The plaintext is never written to disk.

---

## Encryption module (`source/controls/web/crypto.ts`)

### Key derivation

The 32-byte AES key is derived from:

```
SYPHER_SECRET env var  →  if set, use this
JWT_SECRET env var     →  fallback
built-in string        →  last resort (set SYPHER_SECRET in production)
```

Key is derived via `SHA-256(secret)` — the raw secret is never used directly.

> **Production recommendation:** Set `SYPHER_SECRET` to a strong random string.
> This key is what protects `owner.json` and `pin.json`.

### API

```ts
import { encryptJSON, decryptJSON, isEncrypted } from "./crypto";

// Encrypt an object and get a JSON envelope string
const envelope = encryptJSON({ accessCode: "258080" });

// Decrypt an envelope string back to the original object
const obj = decryptJSON<{ accessCode: string }>(envelope);

// Check whether a string is an encrypted envelope
const isSafe = isEncrypted(rawFileContents); // true / false
```

### Algorithm details

| Detail | Value |
|--------|-------|
| Algorithm | AES-256-GCM |
| Key length | 256 bits (32 bytes, SHA-256 of secret) |
| IV | 16 random bytes per write (via `crypto.randomBytes`) |
| Auth tag | 16 bytes (GCM tag — detects tampering) |
| Encoding | All binary values stored as hex strings |

Every write generates a new random IV — two identical plaintexts produce
different ciphertexts. The GCM auth tag means any bit flip in the file is
detected on decryption.

---

## Auto-migration

On first boot after upgrading from an older version, the server automatically
migrates `owner.json`:

1. Detects plain JSON format (`isEncrypted()` returns `false`)
2. Splits `accessCode` out into a new `pin.json`
3. Re-saves `owner.json` with only credentials (no PIN), encrypted
4. Re-saves `pin.json` with only the PIN, encrypted

Migration is transparent — the server boots normally; no manual action needed.

---

## The PIN (`pin.json`)

The dashboard entry PIN is the first thing any visitor must enter. It acts as
a lightweight "invite gate" in front of the login form.

- 4–12 digit numeric value
- Stored encrypted in `pin.json`
- Completely separate from login credentials
- Changing the PIN does **not** invalidate existing login sessions

### API endpoints

#### `POST /api/security/verify`

```
Body:    { code: string }
Returns: { success: true }  or  401 { error: "Incorrect access code" }
Auth:    None
```

Verifies the PIN. Used by the SecurityPanel page before login is shown.

#### `PATCH /api/security/pin` *(admin only)*

```
Body:    { pin: string }   // 4–12 digits
Returns: { success, message }
Auth:    Bearer token, admin role
```

Changes the PIN. The new PIN is encrypted and written to `pin.json` immediately.
Users who have already passed the PIN screen are not affected — the new PIN
only applies to the next fresh session.

---

## The owner account (`owner.json`)

`owner.json` stores the master credentials used to bootstrap the first admin
account on startup.

```json
{
  "ownerName":     "Administrator",
  "ownerEmail":    "admin@sypher.ai",
  "ownerPassword": "admin123"
}
```

> This is the decrypted shape — the actual file on disk is an encrypted envelope.

### Bootstrap behaviour

On every startup, `bootstrapOwner()` runs:

- **First boot** (no user record exists) — creates the admin account with a
  bcrypt hash of `ownerPassword`. Logs `Owner account bootstrapped`.
- **Subsequent boots** (account exists) — only ensures `role: "admin"` is set.
  The password is **never overwritten**. Changes made via the Profile page persist.

This means you can safely change the admin password through the dashboard
and it will survive server restarts.

When the admin changes their password via `PATCH /api/auth/me/password`,
`owner.json` is also updated (re-encrypted) so that a future first-boot reset
would use the new password.

---

## Typed globals (`source/controls/web/globals.ts`)

All `globalThis` accesses for bot instances are routed through a single typed
wrapper module — no raw `(globalThis as any)` casts outside this file.

```ts
import {
  getSypher,           // → GlobalSypher | undefined
  getTelegramBot,      // → TelegramBot | undefined
  getTelegramBotInfo,  // → TGBotInfo | undefined
  getDiscordClient,    // → Client | undefined
  getFCABotInfo,       // → FCABotInfo | undefined
  getPagebotToken,     // → string | undefined
  getBotStatus,        // → BotStatusGlobal (never undefined)
} from "./globals";
```

Each accessor returns `undefined` before the corresponding bot has connected.
API endpoints check for `undefined` and return `503 Bot not connected` before
attempting any bot operation.

---

## Checklist for production

- [ ] Set `SYPHER_SECRET` to a strong random string (32+ chars)
- [ ] Set `JWT_SECRET` to a different strong random string
- [ ] Change the default PIN from `owner.json` via the Profile page
- [ ] Change the default admin password (`admin123`) via the Profile page
- [ ] Run behind HTTPS (nginx, Caddy, Cloudflare Tunnel, etc.)
- [ ] Keep `.dashboard-users.json`, `owner.json`, `pin.json` out of version control
- [ ] Never commit `botstate.json` (Facebook session cookies)
