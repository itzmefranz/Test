# Response API

Every command's `onCall` handler receives a `response` object — a unified
abstraction that hides the underlying platform (Telegram or Facebook Messenger)
behind a simple, consistent interface.

You never call `bot.sendMessage()` or `api.sendMessage()` directly inside a
command. Use `response` instead.

---

## Methods

### `response.send(message)`

Sends a message to the current chat or thread.

```ts
await response.send("Hello, world!");
```

Supports SypherAI markup tags (parsed automatically):

```ts
await response.send(`
  <title>Status</title>
  <msg>All systems operational.</msg>
  <code>uptime: ${process.uptime().toFixed(1)}s</code>
`);
```

If the message contains `<photo>` tags, photos are delivered first, then the
remaining text:

```ts
await response.send(`
  <photo src="https://example.com/chart.png">Performance chart</photo>
  <msg>Everything looks good.</msg>
`);
```

---

### `response.reply(message)`

Same as `send()` but quotes / replies to the original triggering message.

- **Telegram** — sets `reply_to_message_id` so the message is threaded.
- **Facebook** — passes `event.messageID` to quote the original message.

```ts
await response.reply("Pong! 🏓");
```

With tags:

```ts
await response.reply(`
  <title>Pong</title>
  <msg>Round-trip: ${latency}ms</msg>
`);
```

---

### `response.sendPhoto(url, caption?)`

Sends a photo by URL. The caption is optional.

```ts
await response.sendPhoto("https://i.imgur.com/abc.jpg");
await response.sendPhoto("https://i.imgur.com/abc.jpg", "A cute cat 🐱");
```

Platform behaviour:

| Platform | How it works |
|----------|-------------|
| Telegram | `bot.sendPhoto(chatId, url, { caption })` |
| Facebook | `api.sendMessage({ url }, threadID, cb)` + follow-up text for caption |

This method is called automatically by `send()` and `reply()` whenever a
`<photo>` tag is found in the message string — you only need to call it
directly if you already have the URL as a variable.

---

## Tag auto-parsing

All three methods run the input string through the SypherAI tag parser before
sending. The target format is chosen automatically:

| Platform | Parser target | Title tag | Code tag |
|----------|--------------|-----------|----------|
| Telegram | `"telegram"` | `<b>[…]</b>` | `<pre>…</pre>` |
| Facebook | `"plain"` | `[…]` | ` ``` ` fences |

---

## Platform detection inside a command

If you need to do something platform-specific, check `api` or `bot`:

```ts
async onCall({ response, api, bot, event, msg }) {
  if (api) {
    // Facebook Messenger path
    const senderId = event?.senderID;
    await response.send(`Your FB sender ID is ${senderId}`);
  } else if (bot) {
    // Telegram path
    const userId = msg?.from?.id;
    await response.send(`Your Telegram user ID is ${userId}`);
  }
}
```

---

## Error handling

`send()`, `reply()`, and `sendPhoto()` all return Promises. If the platform
API call fails, the promise rejects. Errors are caught by the dispatcher and
logged under the `ERROR` category — commands do not need their own try/catch
for basic sends.

For critical paths where you want custom error handling:

```ts
try {
  await response.send("...");
} catch (err) {
  await response.send(`<title>Error</title><msg>Something went wrong.</msg>`);
}
```

---

## Summary

| Method | Sends | Quotes original? |
|--------|-------|-----------------|
| `send(message)` | Text + photos | No |
| `reply(message)` | Text + photos | Yes |
| `sendPhoto(url, caption?)` | Photo only | No |
