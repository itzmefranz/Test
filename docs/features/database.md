# Database (GlobalDB)

SypherAI uses MongoDB as its primary data store, accessed through `GlobalDB` —
a simple factory that returns a key-value store scoped to a named collection.

---

## Setup

Set the `MONGO_URI` environment variable to your MongoDB connection string:

```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/sypherai
```

---

## Getting a collection

```ts
import { GlobalDB } from "@sypher/globalDB";

const db = GlobalDB("users");       // one collection per logical domain
const economy = GlobalDB("economy");
const settings = GlobalDB("settings");
```

Each call to `GlobalDB("name")` returns the **same** instance for that
collection — connections are shared and never duplicated.

---

## Basic operations

### Write a value

```ts
await db.put("user:123", { xp: 0, level: 1, coins: 100 });
```

Uses MongoDB upsert — creates the document if it doesn't exist, updates it if
it does.

### Read a value

```ts
const user = await db.get("user:123");
// → { xp: 0, level: 1, coins: 100 }  or  null if not found
```

### Check existence

```ts
const exists = await db.containsKey("user:123");
// → true or false
```

### Delete a value

```ts
await db.remove("user:123");
```

---

## Bulk operations

### Write multiple values at once

```ts
await db.bulkPut({
  "user:1": { xp: 100 },
  "user:2": { xp: 200 },
  "user:3": { xp: 300 },
});
```

### Partial update (merge properties)

```ts
// Only updates the listed properties — does not replace the whole document
await db.bulkPutProperties({
  "user:1": { xp: 150 },   // sets xp to 150, leaves other fields intact
  "user:2": { coins: 500 },
});
```

### Read multiple values

```ts
const values = await db.bulkGet("user:1", "user:2", "user:3");
// → [{ xp: 100 }, { xp: 200 }, { xp: 300 }]
```

### Read multiple values as key-value pairs

```ts
const entries = await db.bulkGetEntries("user:1", "user:2");
// → [["user:1", { xp: 100 }], ["user:2", { xp: 200 }]]
```

---

## Collection helpers

### List all keys

```ts
const keys = await db.keys();
// → ["user:1", "user:2", "user:3"]
```

### List all values

```ts
const values = await db.values();
```

### List all entries

```ts
const entries = await db.entries();
// → [{ key: "user:1", value: { xp: 100 } }, ...]
```

### Collection size

```ts
const count = await db.size();
// → 3
```

### Export as plain object

```ts
const obj = await db.toObject();
// → { "user:1": { xp: 100 }, "user:2": { xp: 200 } }
```

---

## Async iteration

### Iterate keys

```ts
for await (const key of db.iKeys()) {
  console.log(key);
}
```

### Iterate values

```ts
for await (const value of db.iValues()) {
  console.log(value);
}
```

### Iterate all entries (for...of)

```ts
for await (const { key, value } of db) {
  console.log(key, value);
}
```

---

## Advanced: raw query

Use a Mongoose filter or a custom query builder for complex lookups:

```ts
// Filter object
const results = await db.query({ "value.level": { $gte: 5 } });

// Query builder function
const results2 = await db.query((model) =>
  model.find({ key: /^user:/ }).limit(10)
);
```

Returns `[key, value][]` tuples.

---

## Usage inside a command

```ts
import type { SypherAI } from "@sypher/types";
import { GlobalDB }       from "@sypher/globalDB";

const db = GlobalDB("economy");

const command: SypherAI.Command = {
  name: "balance",
  // ...other fields...
  async onCall({ response, event, msg }) {
    const userId = event?.senderID ?? String(msg?.from?.id) ?? "anon";

    let wallet = await db.get(`wallet:${userId}`);
    if (!wallet) {
      wallet = { coins: 0 };
      await db.put(`wallet:${userId}`, wallet);
    }

    await response.send(
      `<title>Balance</title><msg>💰 You have ${wallet.coins} coins.</msg>`
    );
  },
};

export default command;
```

---

## Key naming conventions

Use a `domain:id` key format to avoid collisions between collections:

```
user:123456789
wallet:123456789
cooldown:ping:123456789
settings:global
```

---

## Environment variable

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | Yes | Full MongoDB connection string |
