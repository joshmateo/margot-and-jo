#!/usr/bin/env node

/**
 * Builds the static GitHub Pages bundle into ./out while preserving server-only
 * API routes (src/app/api/**) and Cache Components compatibility for local dev
 * and `npm run build`.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const stashDir = path.join(rootDir, ".pages-api-stash");
const manifestPath = path.join(rootDir, "src", "app", "manifest.ts");
const nextTypesDir = path.join(rootDir, ".next", "types");
const outDir = path.join(rootDir, "out");

let stashedApi = false;
let originalManifest = null;

function restoreWorkspace() {
  if (originalManifest !== null) {
    fs.writeFileSync(manifestPath, originalManifest);
    originalManifest = null;
  }
  if (stashedApi && fs.existsSync(stashDir) && !fs.existsSync(apiDir)) {
    fs.renameSync(stashDir, apiDir);
    stashedApi = false;
  }
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    restoreWorkspace();
    process.exit(130);
  });
}

try {
  if (fs.existsSync(stashDir)) {
    throw new Error(
      `Found unexpected ${stashDir}. Restore or remove it before running build:pages.`,
    );
  }

  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, stashDir);
    stashedApi = true;
  }

  if (fs.existsSync(manifestPath)) {
    const content = fs.readFileSync(manifestPath, "utf8");
    if (!content.includes('export const dynamic = "force-static"')) {
      originalManifest = content;
      fs.writeFileSync(
        manifestPath,
        `export const dynamic = "force-static";\n${content}`,
      );
    }
  }

  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  const nextBin = path.join(rootDir, "node_modules", ".bin", "next");
  const result = spawnSync(nextBin, ["build"], {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_STATIC_EXPORT: "true",
    },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
  console.log("Static GitHub Pages export ready in ./out");
} finally {
  restoreWorkspace();
}
