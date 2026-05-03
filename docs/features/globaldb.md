# GlobalDB Reference

`GlobalDB` is a thin factory wrapper around `CassMongo` — SypherAI's
MongoDB key-value adapter.  This page is the complete method reference.

For usage patterns and examples in commands, see [database.md](./database.md).

---

## Import

```ts
import { GlobalDB } from "@sypher/globalDB";
const db = GlobalDB("my-collection");
```

---

## Method reference

### Connection

| Method | Returns | Description |
|--------|---------|-------------|
| `db.start()` | `Promise<void>` | Opens the MongoDB connection. Called automatically by `GlobalDB()`. |

---

### Single-key operations

| Method | Returns | Description |
|--------|---------|-------------|
| `db.get(key)` | `Promise<any \| null>` | Get value by key. Returns `null` if missing. |
| `db.put(key, value)` | `Promise<void>` | Upsert a key-value pair. |
| `db.remove(key)` | `Promise<void>` | Delete a key. No-op if missing. |
| `db.containsKey(key)` | `Promise<boolean>` | Check if a key exists. |

---

### Bulk operations

| Method | Returns | Description |
|--------|---------|-------------|
| `db.bulkGet(...keys)` | `Promise<any[]>` | Get multiple values (order may differ from request). |
| `db.bulkGetEntries(...keys)` | `Promise<[string, any][]>` | Get multiple values as `[key, value]` pairs. |
| `db.bulkPut(pairs)` | `Promise<void>` | Upsert multiple pairs from a plain object. |
| `db.bulkPutProperties(pairs)` | `Promise<void>` | Partial update (merge) multiple documents using `$set`. |

---

### Collection helpers

| Method | Returns | Description |
|--------|---------|-------------|
| `db.keys()` | `Promise<string[]>` | All keys in the collection. |
| `db.values()` | `Promise<any[]>` | All values in the collection. |
| `db.entries()` | `Promise<{ key, value }[]>` | All documents as `{ key, value }` objects. |
| `db.size()` | `Promise<number>` | Number of documents in the collection. |
| `db.toObject()` | `Promise<Record<string, any>>` | Collection as a plain `{ key: value }` object. |
| `db.toJSON()` | `Promise<Record<string, any>>` | Alias for `toObject()` (used by JSON serialisers). |
| `db.load()` | `Promise<Record<string, any>>` | Same as `toObject()` but passes through `preProc()`. |
| `db.clear()` | `Promise<void>` | Delete **all** documents. Only works when `allowClear: true`. |

---

### Async iterators

| Method | Description |
|--------|-------------|
| `db.iKeys()` | Async generator — yields each key one at a time. |
| `db.iValues()` | Async generator — yields each value one at a time. |
| `for await (const entry of db)` | Yields `{ key, value }` objects (via `Symbol.asyncIterator`). |

---

### Advanced query

```ts
db.query(filter): Promise<[string, any][]>
```

Accepts either a Mongoose filter object or a function that receives the Mongoose
model and returns a query:

```ts
// Filter object
const pairs = await db.query({ "value.level": { $gte: 10 } });

// Query builder
const pairs2 = await db.query((model) => model.find({}).sort({ key: 1 }).limit(5));
```

---

## `CassMongoManager`

If you need direct access to the connection manager (e.g. to list all active
collections), import it directly:

```ts
import { CassMongoManager } from "source/adaptor/database/cass-mongo/cass-mongo";

const manager = new CassMongoManager();
console.log(manager.listInstances()); // ["mongodb+srv://...-users", ...]
console.log(manager.getAll());        // { "...": CassMongo, ... }
```

`GlobalDB` uses a module-level singleton of `CassMongoManager` — you do not
need to manage connections yourself.
