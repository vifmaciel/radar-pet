import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const result = spawnSync(process.execPath, [
  resolve("node_modules/wrangler/bin/wrangler.js"),
  "d1", "migrations", "apply", "DB", "--local",
  "--config", "scripts/wrangler.local.jsonc", "--persist-to", ".wrangler/state",
], {
  stdio: "inherit",
  env: { ...process.env, WRANGLER_WRITE_LOGS: "false", WRANGLER_LOG_PATH: ".wrangler/logs" },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
