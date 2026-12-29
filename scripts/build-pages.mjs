#!/usr/bin/env node

/**
 * Builds the static GitHub Pages bundle into ./out while preserving server-only
 * API routes (src/app/api/**) for local development (`npm run dev`).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const stashDir = path.join(rootDir, ".pages-api-stash");
const nextTypesDir = path.join(rootDir, ".next", "types");
const outDir = path.join(rootDir, "out");

let stashed = false;

function restoreApiDir() {
  if (stashed && fs.existsSync(stashDir) && !fs.existsSync(apiDir)) {
    fs.renameSync(stashDir, apiDir);
    stashed = false;
  }
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    restoreApiDir();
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
    stashed = true;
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
  restoreApiDir();
}
