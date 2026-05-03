# SypherAI Markup Tags

SypherAI commands can use a set of custom XML-like tags in their output strings.
These tags are parsed **automatically** by `Response.send()` and `Response.reply()`
before anything is sent to the platform — no extra imports needed inside a command.

---

## Supported Tags

| Tag | Purpose |
|-----|---------|
| `<title>…</title>` | Bold section heading |
| `<msg>…</msg>` | Main body text |
| `<code>…</code>` | Code block |
| `<fonts name="…">…</fonts>` | Named font hint |
| `<photo src="…">caption</photo>` | Inline image (paired) |
| `<photo src="…" />` | Inline image (self-closing, no caption) |

---

## Platform output

Each tag is rendered differently depending on the active platform:

| Tag | Telegram | Facebook / plain |
|-----|----------|-----------------|
| `<title>` | `<b>[ … ]</b>` (HTML bold) | `[ … ]` (plain brackets) |
| `<code>` | `<pre>…</pre>` (monospace block) | ` ``` ` fences |
| `<msg>` | passed through | passed through |
| `<fonts>` | inner text only | inner text only |
| `<photo>` | `bot.sendPhoto()` | `api.sendMessage({ url })` |

---

## `<title>`

Adds a bold heading above the message body.

```ts
await response.send(`
  <title>Hello World</title>
  <msg>This is the body.</msg>
`);
```

**Telegram output:**
```
[ Hello World ]
This is the body.
```
*(rendered as `<b>[ Hello World ]</b>` in HTML)*

---

## `<msg>`

The main body of your message. Use this to separate body text from other tags.

```ts
await response.send("<msg>All systems operational.</msg>");
```

Text outside of any tag is also preserved — `<msg>` just makes intent explicit.

---

## `<code>`

Renders content as a monospace code block.

```ts
await response.send(`
  <title>Uptime</title>
  <code>${process.uptime().toFixed(2)}s</code>
`);
```

**Telegram output:** `<pre>123.45s</pre>`
**Facebook output:** ` ```123.45s``` `

Multi-line code works too:

```ts
await response.send(`
  <code>
const x = 1;
const y = 2;
console.log(x + y); // 3
  </code>
`);
```

---

## `<fonts>`

Hints a named font for canvas rendering or styled output. The inner text is
passed through unchanged — the font name is made available via `ParseResult.font`.

```ts
await response.send(`
  <fonts name="Poppins">Hello in Poppins!</fonts>
`);
```

Use `parseMessage()` directly if you need the font name:

```ts
import { parseMessage } from "@sypher/messageParser";

const { font, output } = parseMessage(
  '<fonts name="Roboto">Some text</fonts>'
);
// font   → "Roboto"
// output → "Some text"
```

---

## `<photo>`

Sends an image by URL. Photos are delivered **before** the text portion of the
message. Supports both paired and self-closing forms.

### Paired (with caption)

```ts
await response.send(`
  <photo src="https://i.imgur.com/abc.jpg">A cute cat 🐱</photo>
  <msg>Here is today's photo!</msg>
`);
```

The caption appears beneath the image on Telegram. On Facebook, the caption is
sent as a follow-up text message right after the image.

### Self-closing (no caption)

```ts
await response.send(`
  <photo src="https://i.imgur.com/xyz.jpg" />
  <msg>No caption this time.</msg>
`);
```

### Multiple photos

```ts
await response.send(`
  <title>Gallery</title>
  <photo src="https://example.com/1.jpg">First</photo>
  <photo src="https://example.com/2.jpg">Second</photo>
  <msg>End of gallery.</msg>
`);
```

Photos are sent in source order, then the text is sent once.

### Direct API call

You can also skip the tag and call `sendPhoto()` directly:

```ts
await response.sendPhoto(
  "https://i.imgur.com/abc.jpg",
  "Optional caption"
);
```

---

## Mixing tags

All tags can be freely mixed in one string:

```ts
await response.send(`
  <title>Pipeline Report</title>
  <photo src="https://example.com/chart.png">Performance chart</photo>
  <msg>Everything is running smoothly.</msg>
  <code>
uptime : 4h 32m
latency: 12ms
  </code>
`);
```

**Delivery order:** photos → text (title + msg + code blocks)

---

## Using `parseMessage()` standalone

If you need to parse tags outside of a `Response` (e.g. for logging or Discord
embed building), call `parseMessage()` directly:

```ts
import { parseMessage, ParseTarget } from "@sypher/messageParser";

const result = parseMessage(
  "<title>Hi</title><photo src=\"https://example.com/a.jpg\">Cap</photo><msg>Body</msg>",
  "discord"
);

console.log(result.output);         // "**[ Hi ]**\n\nBody"
console.log(result.title);          // "Hi"
console.log(result.photos[0].url);  // "https://example.com/a.jpg"
console.log(result.photos[0].caption); // "Cap"
```
