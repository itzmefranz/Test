# Message Parser (standalone)

The SypherAI tag parser is available as a standalone function for use outside
of the `Response` class — useful for building Discord embeds, logging, testing,
or any situation where you need to process tags without sending to a platform.

---

## Import

```ts
import { parseMessage, ParseTarget, ParseResult, PhotoEntry } from "@sypher/messageParser";
```

---

## `parseMessage(raw, target?)`

```ts
function parseMessage(raw: string, target?: ParseTarget): ParseResult
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `raw` | `string` | — | The input string, possibly containing markup tags |
| `target` | `ParseTarget` | `"plain"` | Platform format to emit |

### `ParseTarget` values

| Value | Title | Code | Use when |
|-------|-------|------|----------|
| `"plain"` | `[…]` | ` ``` ` fences | Facebook, logging, testing |
| `"telegram"` | `<b>[…]</b>` | `<pre>…</pre>` | Telegram HTML mode |
| `"discord"` | `**[…]**` | ` ``` ` fences | Discord markdown |

---

## `ParseResult` shape

```ts
interface ParseResult {
  output: string;         // Processed text ready to send
  title:  string | null;  // Extracted <title> text (or null)
  font:   string | null;  // Extracted <fonts name="…"> value (or null)
  photos: PhotoEntry[];   // All <photo> entries found, in source order
}

interface PhotoEntry {
  url:     string;  // Direct image URL
  caption: string;  // Caption text (empty string when absent)
}
```

---

## Examples

### Basic text tags

```ts
const result = parseMessage(
  "<title>Hello</title><msg>World!</msg>",
  "telegram"
);

result.output; // "<b>[ Hello ]</b>\n\nWorld!"
result.title;  // "Hello"
result.photos; // []
```

### Code block

```ts
const { output } = parseMessage(
  "<code>const x = 1 + 2;\nconsole.log(x);</code>",
  "discord"
);

// output →
// ```
// const x = 1 + 2;
// console.log(x);
// ```
```

### Photo tags

```ts
const { output, photos } = parseMessage(`
  <photo src="https://example.com/cat.jpg">A cute cat 🐱</photo>
  <photo src="https://example.com/dog.jpg" />
  <msg>Look at these animals!</msg>
`);

output;         // "Look at these animals!"
photos.length;  // 2
photos[0];      // { url: "https://example.com/cat.jpg", caption: "A cute cat 🐱" }
photos[1];      // { url: "https://example.com/dog.jpg", caption: "" }
```

### Font extraction

```ts
const { font, output } = parseMessage(
  '<fonts name="Poppins">Hello in Poppins!</fonts>'
);

font;   // "Poppins"
output; // "Hello in Poppins!"
```

### Title extraction for Discord embeds

```ts
const { title, output } = parseMessage(
  "<title>Bot Status</title><msg>All systems go.</msg>",
  "discord"
);

// Build a Discord embed using the extracted title
const embed = {
  title:       title ?? "Message",     // "Bot Status"
  description: output,                 // "**[ Bot Status ]**\n\nAll systems go."
};
```

### Full pipeline (all tags)

```ts
const result = parseMessage(`
  <title>Dashboard</title>
  <photo src="https://example.com/chart.png">Weekly chart</photo>
  <msg>Here is your weekly summary.</msg>
  <code>
users  : 1,204
messages: 34,891
uptime  : 99.9%
  </code>
`, "telegram");

result.output;
// <b>[ Dashboard ]</b>
//
// Here is your weekly summary.
//
// <pre>
// users  : 1,204
// messages: 34,891
// uptime  : 99.9%
// </pre>

result.photos[0];
// { url: "https://example.com/chart.png", caption: "Weekly chart" }
```

---

## Processing order

Tags are always processed in this order, regardless of their position in the
source string:

1. `<photo>` (both self-closing and paired) — removed from `output`, pushed to `photos[]`
2. `<title>` — formatted and kept in `output`
3. `<code>` — formatted and kept in `output`
4. `<fonts>` — font name captured, inner text kept in `output`
5. `<msg>` — inner text kept in `output`
6. Whitespace normalisation — runs of 3+ newlines collapsed to 2

---

## Notes

- Tag matching is **case-insensitive** (`<TITLE>` = `<title>`)
- Tags can span multiple lines
- Unknown / unrecognised tags are left in the output unchanged
- Text outside any tag is always preserved
