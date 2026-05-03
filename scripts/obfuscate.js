/**
 * Post-build obfuscation script.
 * Runs after `tsc && tsc-alias` to obfuscate every .js file in dist/.
 *
 * Safe settings for Node.js CommonJS output:
 *  - No control-flow flattening (breaks async/await in complex cases)
 *  - No self-defending / debug-protection (browser-only features)
 *  - String array with base64 encoding + rotation
 *  - Hexadecimal identifier renaming
 *  - No source maps generated
 */

const { obfuscate } = require("javascript-obfuscator");
const fs   = require("fs");
const path = require("path");

const DIST_DIR = path.join(__dirname, "..", "dist");

const OBF_OPTIONS = {
  compact:                          true,
  controlFlowFlattening:            false,
  controlFlowFlatteningThreshold:   0,
  deadCodeInjection:                false,
  debugProtection:                  false,
  disableConsoleOutput:             false,
  identifierNamesGenerator:         "hexadecimal",
  log:                              false,
  numbersToExpressions:             true,
  renameGlobals:                    false,
  renameProperties:                 false,
  selfDefending:                    false,
  simplify:                         true,
  splitStrings:                     true,
  splitStringsChunkLength:          10,
  stringArray:                      true,
  stringArrayCallsTransform:        true,
  stringArrayCallsTransformThreshold: 0.75,
  stringArrayEncoding:              ["base64"],
  stringArrayIndexShift:            true,
  stringArrayRotate:                true,
  stringArrayShuffle:               true,
  stringArrayWrappersCount:         2,
  stringArrayWrappersChunkLength:   10,
  stringArrayWrappersParametersMaxCount: 4,
  stringArrayWrappersType:          "function",
  stringArrayThreshold:             0.75,
  transformObjectKeys:              false,
  unicodeEscapeSequence:            false,
};

let total = 0;
let done  = 0;

function walkDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      total++;
      try {
        const src    = fs.readFileSync(full, "utf-8");
        const result = obfuscate(src, OBF_OPTIONS);
        fs.writeFileSync(full, result.getObfuscatedCode(), "utf-8");
        done++;
      } catch (err) {
        console.warn(`  [WARN] skipped ${path.relative(DIST_DIR, full)}: ${err.message}`);
      }
    }
  }
}

if (!fs.existsSync(DIST_DIR)) {
  console.error("[obfuscate] dist/ not found — run `npm run build` first.");
  process.exit(1);
}

console.log("[obfuscate] Starting obfuscation of dist/ …");
walkDir(DIST_DIR);
console.log(`[obfuscate] Done — ${done}/${total} files obfuscated.`);
