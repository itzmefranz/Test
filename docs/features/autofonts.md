# AutoFonts

AutoFonts is SypherAI's automated font manager.  It scans the local `./fonts/`
directory for font files and, when a requested font is missing, downloads it
automatically from Google Fonts and saves it locally.

Fonts are used by the `<fonts>` tag in the message parser and by the canvas /
image rendering pipeline (`source/adaptor/styler/canvas/`).

---

## Import

```ts
import { loadFonts, getFont, listFonts, ensureFont } from "@sypher/autofonts";
```

---

## Directory layout

```
fonts/              ← created automatically on first use
├── Poppins-Regular.ttf
├── Roboto-Regular.ttf
└── ...
```

The `fonts/` folder lives at the project root and is **git-ignored** — fonts are
always re-downloaded on first use, so they are never lost between environments.

---

## `loadFonts()`

Scans `./fonts/` and registers every supported font file in the in-memory
registry.  Call this once during startup (or after manually adding a font file).

```ts
const count = loadFonts();
console.log(`Loaded ${count} fonts.`);
```

Supported extensions: `.ttf`, `.woff`, `.woff2`, `.otf`

Returns the number of fonts successfully loaded.

---

## `getFont(name)`

Looks up a font by name (case-insensitive).

```ts
const font = getFont("Poppins");

if (font) {
  console.log(font.name);  // "Poppins-Regular"
  console.log(font.path);  // "/app/fonts/Poppins-Regular.ttf"
  console.log(font.ext);   // ".ttf"
}
```

Returns a `FontEntry` or `undefined` if the font is not loaded.

---

## `listFonts()`

Returns every font currently in the registry as an array of `FontEntry` objects.

```ts
const all = listFonts();
all.forEach((f) => console.log(f.name));
```

---

## `ensureFont(fontFamily)`

Downloads a font from Google Fonts if it is not already present locally, saves
it to `./fonts/`, and refreshes the registry.

```ts
const entry = await ensureFont("Poppins");

if (entry) {
  console.log("Font ready at:", entry.path);
} else {
  console.log("Download failed — check your internet connection.");
}
```

If the font already exists locally, `ensureFont` returns the cached entry
immediately without making any network requests.

---

## `FontEntry` type

```ts
interface FontEntry {
  name:    string;   // File name without extension, e.g. "Poppins-Regular"
  path:    string;   // Absolute path on disk
  ext:     string;   // ".ttf", ".woff", ".woff2", or ".otf"
}
```

---

## Using with the `<fonts>` tag

When a command uses `<fonts name="Poppins">`, the parser extracts the font name
into `ParseResult.font`.  Pass it to `getFont()` to resolve the file path for
canvas / image rendering:

```ts
import { parseMessage }          from "@sypher/messageParser";
import { getFont, ensureFont }   from "@sypher/autofonts";

const { font, output } = parseMessage(
  '<fonts name="Poppins">Hello!</fonts>',
  "plain"
);

if (font) {
  const entry = getFont(font) ?? await ensureFont(font);
  if (entry) {
    // Use entry.path to load the font into your canvas renderer
  }
}
```

---

## Pre-loading fonts at startup

Add `loadFonts()` to `source/controls/console/server.ts` to pre-scan the
directory on every startup:

```ts
import { loadFonts } from "@sypher/autofonts";

export async function server() {
  // ... banner logs ...
  const fontCount = loadFonts();
  log("FONTS", `${fontCount} fonts loaded from ./fonts/`);
  // ... rest of startup ...
}
```

---

## Manually adding fonts

Drop any `.ttf`, `.woff`, `.woff2`, or `.otf` file into `./fonts/` and call
`loadFonts()` to register it without downloading:

```bash
cp MyCustomFont.ttf ./fonts/
```

```ts
loadFonts(); // picks up the new file immediately
```
