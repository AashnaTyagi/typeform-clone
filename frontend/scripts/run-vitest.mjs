// Runs Vitest from a normalised working directory.
// On Windows, a lowercase drive letter (e.g. "c:\..." from some editor terminals) makes Vitest
// load two copies of its runner and every suite fails with "reading 'config'". Upper-casing the
// drive letter avoids that; on other platforms the path is unchanged.
import { spawnSync } from "node:child_process";
import path from "node:path";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const cli = path.join(cwd, "node_modules", "vitest", "vitest.mjs");
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(result.status ?? 1);
