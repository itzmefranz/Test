# Writing Commands

Commands are the primary way to add features to SypherAI.  Each command is a
single `.ts` file that exports a default object implementing `SypherAI.Command`.

---

## File location

Place command files in any of these directories depending on which platforms
the command targets:

| Folder | When to use |
|--------|-------------|
| `sypher/modules/commands/global/` | Works the same on all platforms |
| `sypher/modules/commands/discord/ts/` | Discord-only, standard TypeScript |
| `sypher/modules/commands/discord/tsx/` | Discord-only, TSX/embed syntax |
| `sypher/modules/commands/telegram/ts/` | Telegram-only |
| `sypher/modules/commands/fca/ts/` | Facebook Messenger only |
| `sypher/modules/commands/pagebot/ts/` | Facebook Pages / Instagram |

> The loader currently scans the flat `sypher/modules/commands/` root.
> Move commands into sub-folders as the multi-loader is built out.

---

## Minimal command template

```ts
import type { SypherAI } from "@sypher/types";

const command: SypherAI.Command = {
  name:        "hello",          // trigger word (case-insensitive)
  role:        0,                // 0 = everyone
  usage:       "[hello]",        // shown in help
  author:      "Your Name",
  aliases:     ["hi", "hey"],    // alternative trigger words
  cooldowns:   5,                // seconds between uses
  description: "Greets the user.",
  category:    "utility",

  config: {
    maintenance: false,
    usePrefix:   true,
    limiter: { isLimit: false, limitUsage: 0, time: 0 },
  },

  async onCall({ response, args }) {
    await response.send("Hello!");
  },
};

export default command;
```

---

## Required fields

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Primary trigger word |
| `role` | `number` | Minimum permission level (`0` = all users) |
| `usage` | `string` | Short usage hint shown in `help` |
| `author` | `string` | Your name or handle |
| `aliases` | `string[]` | Alternative trigger words (can be empty `[]`) |
| `cooldowns` | `number` | Seconds to wait between uses |
| `description` | `string` | One-line description shown in `help` |
| `category` | `string` | Group bucket for `help` listings |
| `config` | `SypherAI.CommandConfig` | Maintenance / prefix / limiter flags |
| `onCall` | `function` | Main execution handler |

---

## The `onCall` context

`onCall` receives a single `ctx` object:

```ts
async onCall({ response, args, api, event, bot, msg }) {
  // response — send/reply/sendPhoto abstraction (always present)
  // args      — tokenised arguments after the command name
  // api       — fca-unofficial API (Facebook only, may be undefined)
  // event     — raw Facebook event (Facebook only, may be undefined)
  // bot       — TelegramBot instance (Telegram only, may be undefined)
  // msg       — Telegram Message object (Telegram only, may be undefined)
}
```

### Detecting the active platform

```ts
async onCall({ response, api, bot }) {
  if (api) {
    await response.send("You're on Facebook Messenger.");
  } else if (bot) {
    await response.send("You're on Telegram.");
  }
}
```

---

## Working with arguments

```ts
// User sends: /calc add 10 20
async onCall({ response, args }) {
  const operation = args[0];   // "add"
  const a = Number(args[1]);   // 10
  const b = Number(args[2]);   // 20

  if (!operation || isNaN(a) || isNaN(b)) {
    await response.reply("Usage: calc <add|sub> <a> <b>");
    return;
  }

  const result = operation === "add" ? a + b : a - b;
  await response.send(`<title>Calc</title><msg>Result: ${result}</msg>`);
}
```

---

## Using the database

```ts
import { GlobalDB } from "@sypher/globalDB";

const db = GlobalDB("economy");

async onCall({ response, event, bot, msg }) {
  const userId = event?.senderID ?? String(msg?.from?.id) ?? "unknown";

  let wallet = await db.get(`wallet:${userId}`);
  if (!wallet) {
    wallet = { coins: 0 };
    await db.put(`wallet:${userId}`, wallet);
  }

  await response.send(`<title>Wallet</title><msg>You have ${wallet.coins} coins.</msg>`);
}
```

---

## Sending photos

```ts
async onCall({ response }) {
  // Via tag (recommended)
  await response.send(`
    <title>Cat of the Day</title>
    <photo src="https://cataas.com/cat">Today's cat 🐱</photo>
  `);

  // Or directly
  await response.sendPhoto("https://cataas.com/cat", "Today's cat 🐱");
}
```

---

## Config flags

```ts
config: {
  maintenance: true,  // disables the command globally — returns maintenance msg
  usePrefix:   true,  // requires the bot prefix before the command name
  limiter: {
    isLimit:    true,
    limitUsage: 3,    // max 3 uses…
    time:       60,   // …per 60 seconds
  },
}
```

---

## Full example

```ts
import type { SypherAI } from "@sypher/types";
import { GlobalDB }       from "@sypher/globalDB";

const db = GlobalDB("scores");

const command: SypherAI.Command = {
  name:        "score",
  role:        0,
  usage:       "[score]",
  author:      "Francis Loyd Raval",
  aliases:     ["sc"],
  cooldowns:   10,
  description: "Shows your current score.",
  category:    "game",

  config: {
    maintenance: false,
    usePrefix:   true,
    limiter: { isLimit: false, limitUsage: 0, time: 0 },
  },

  async onCall({ response, event, msg }) {
    const userId = event?.senderID ?? String(msg?.from?.id) ?? "unknown";
    const score  = (await db.get(`score:${userId}`)) ?? 0;

    await response.send(`
      <title>Your Score</title>
      <msg>You currently have <b>${score}</b> points.</msg>
    `);
  },
};

export default command;
```
