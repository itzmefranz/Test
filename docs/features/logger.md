# Logger

SypherAI ships a gradient-coloured terminal logger powered by `chalk` and
`gradient-string`.  Every process run gets a randomly selected colour theme so
you can visually distinguish between bot restarts at a glance.

---

## Import

```ts
import { log } from "@sypher/logger";
```

---

## Basic usage

```ts
log("SYSTEM",    "Bot is starting up…");
log("TELEGRAM",  "Logged in as @MyBot");
log("FACEBOOK",  "MQTT listener active");
log("COMMAND",   "ping executed");
log("DATABASE",  "Connected to MongoDB");
log("ERROR",     "Something went wrong");
```

Each call prints a coloured **category badge** followed by the message.

---

## Signature

```ts
function log(category: string, message: unknown, theme?: ThemeKeys): void
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | `string` | Short label shown in the badge (e.g. `"ERROR"`, `"SYPHER"`) |
| `message` | `unknown` | The log body — any value; objects use `console.log` serialisation |
| `theme` | `ThemeKeys` (optional) | Override the gradient theme for this specific call |

---

## Log categories (conventions)

These are not enforced — use any string that makes sense:

| Category | When to use |
|----------|-------------|
| `"SYSTEM"` | Framework startup / shutdown |
| `"TELEGRAM"` | Telegram platform events |
| `"FACEBOOK"` | Facebook Messenger events |
| `"DISCORD"` | Discord events |
| `"COMMAND"` | Command execution notices |
| `"LOADER"` | Command loading / scanning |
| `"SCAN"` | File scan results |
| `"FAILED"` | Non-fatal failures (bad command, etc.) |
| `"DATABASE"` | MongoDB connection and errors |
| `"ERROR"` | Unhandled errors |
| `"DEBUG"` | Development-time diagnostics |
| `"WARNING"` | Configuration warnings |
| `"SUCCESS"` | Successful operations |
| `"DEVELOPER"` | Developer credits |

---

## Theme override

Pin a specific gradient for a log call:

```ts
log("SUCCESS", "All commands loaded", "emerald");
log("ERROR",   "DB connection failed", "crimson");
log("DEBUG",   "Checking config",      "aurora");
```

Available themes (30 total):
`galaxy`, `aqua`, `hacker`, `flame`, `rose`, `sunflower`, `sunset`, `ocean`,
`purpleDream`, `neon`, `crimson`, `forest`, `candy`, `midnight`, `aurora`,
`lavender`, `matrix`, `peach`, `retro`, `instagram`, `pride`, `vaporwave`,
`emerald`, `coral`, `twilight`, `citrus`, `arctic`, `gold`, `violet`, `spring`

---

## Session theme

On each process startup the logger picks one theme from the 30 available and
uses it for **all** calls that don't specify a theme.  The selection is based
on `Date.now()` so it changes on every restart.

This makes it easy to visually identify "which run is this" in a busy terminal.

---

## Logging objects

Pass any value as `message` — objects are printed by `console.log`:

```ts
log("DEBUG", { key: "user:123", value: { xp: 500 } });
log("ERROR", new Error("Something broke"));
```

---

## Using `globalThis.log`

After `source/sypher.ts` has initialised, `log` is also available globally:

```ts
globalThis.log("COMMAND", "Dispatching ping");
```

This is useful inside modules that cannot import from `@sypher/logger` without
creating a circular dependency.
