# Authentication & User Management

SypherAI V3 uses JWT-based authentication with a two-tier role system.
All dashboard users are stored in `.dashboard-users.json` with bcrypt-hashed passwords.

---

## Auth flow overview

```
1. User enters PIN   → POST /api/security/verify
2. PIN correct       → IndexedDB: pin_verified = true
3. User logs in      → POST /api/auth/login
4. Server returns    → { token, email, role }
5. Client stores     → localStorage + IndexedDB
6. Every API call    → Authorization: Bearer <token>
```

---

## User record shape

```ts
interface DashUser {
  email:        string;
  passwordHash: string;    // bcrypt hash (10 rounds)
  createdAt?:   string;    // ISO timestamp
  role:         "admin" | "user";
  creds?: {                // per-user bot tokens (non-admin accounts)
    telegram?:        string;
    discord?:         string;
    discordClientId?: string;
    fca?:             string;
    pagebot?:         string;
  };
}
```

---

## JWT payload

```ts
{ email: string; role: "admin" | "user" }
```

Tokens expire after **7 days**.
Secret is `JWT_SECRET` env var (falls back to a hardcoded default — set this in production).

---

## Role system

| Role | What it can do |
|------|----------------|
| `admin` | Everything — users, commands, PIN, all bot credentials |
| `user` | View dashboard, read bot info, change own password |

The first account is always the **owner** — bootstrapped from `owner.json` on first
boot with `role: "admin"`. Every subsequent restart checks only whether the owner
account exists; it never overwrites a password changed via the dashboard.

---

## API endpoints

### `POST /api/auth/login`

```
Body:    { email, password }
Returns: { token, email, role }
Auth:    None
```

Validates email + bcrypt hash. Returns a signed 7-day JWT.

### `POST /api/auth/register`

```
Body:    { email, password }
Returns: { success, message }
Auth:    None (PIN screen acts as the invite gate)
```

Creates a new `role: "user"` account. Returns 409 if email already exists.
Password must be at least 6 characters.

### `POST /api/auth/forgot-password`

```
Body:    { email, newPassword }
Returns: { success }
Auth:    None
```

Resets any account's password without current-password verification.
Intended for local/self-hosted use — no email step.

### `PATCH /api/auth/me/password`

```
Body:    { currentPassword, newPassword }
Returns: { token, email, role }
Auth:    Bearer token required
```

Changes the calling user's own password.
- Verifies `currentPassword` against the stored hash
- Issues a **fresh JWT** — the client replaces the stored token so no logout occurs
- If the user is the owner, also updates `owner.json` so bootstrap stays in sync

### `GET /api/users` *(admin only)*

```
Returns: [{ email, createdAt, role }]
Auth:    Bearer token, admin role
```

### `POST /api/users` *(admin only)*

```
Body:    { email, password }
Returns: { success, message }
Auth:    Bearer token, admin role
```

Creates an account directly (no PIN requirement — admin bypass).

### `DELETE /api/users/:email` *(admin only)*

```
Returns: { success, message }
Auth:    Bearer token, admin role
```

Cannot delete your own account.

---

## Frontend integration

The frontend stores auth state in two places kept in sync:

| Store | Keys | Purpose |
|-------|------|---------|
| `localStorage` | `sypher_token`, `sypher_email`, `sypher_role` | Synchronous reads inside components |
| IndexedDB | `jwt_token`, `user_email`, `user_role`, `pin_verified` | Persistent across reloads and tabs |

On load, `App.tsx` reads IndexedDB and mirrors values to localStorage before
rendering, ensuring both stores always agree.

`isTokenAlive(token)` decodes the JWT client-side and returns `false` if it
has expired — the user is redirected to login without a server round-trip.

### Relevant `api.ts` functions

```ts
login(email, password)        // POST login, stores token + role
registerAccount(email, pass)  // POST register
changeMyPassword(cur, next)   // PATCH password, refreshes stored JWT
logout()                      // Clears localStorage + IndexedDB
getEmail()                    // Read current email from localStorage
getRole()                     // Read current role from localStorage
isAdmin()                     // getRole() === "admin"
```

---

## Route guards (App.tsx)

| Guard | Condition | Redirects to |
|-------|-----------|--------------|
| `NeedPin` | stage must be `"pin"` | `/login` or `/dashboard` if already past |
| `NeedLogin` | stage must be `"login"` | `/security` or `/dashboard` |
| `NeedReady` | stage must be `"ready"` | `/security` or `/login` |
| `NeedAdmin` | stage `"ready"` + role `"admin"` | `/dashboard` if user role |

---

## Per-user bot credentials

Non-admin users can store their own bot tokens. These are saved in the `creds`
field of their user record and are returned instead of the global tokens when
they call bot-credential endpoints.

Admins always operate on the global credentials (`bot-creds.json`).

---

## Security notes

- Passwords are hashed with bcrypt (10 rounds) — never stored in plaintext
- JWT secret should be set via `JWT_SECRET` env var in production
- The PIN screen is not a replacement for HTTPS — always run behind a reverse proxy
- `.dashboard-users.json` contains bcrypt hashes — safe to commit if you must, but better kept out of version control
- `owner.json` and `pin.json` are AES-256-GCM encrypted — see [security.md](./security.md)
