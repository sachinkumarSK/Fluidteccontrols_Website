// Practice mode: runs the product editor on this computer against a fake,
// in-memory copy of GitHub seeded with the website's real products and
// photos. Nothing you do here reaches GitHub or the live website, and
// everything resets when you stop it (Ctrl+C).
//
//   npm run playground   then open http://127.0.0.1:8787

import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const adminDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteDir = path.resolve(adminDir, "..");

const mock = spawn(process.execPath, ["test/mock-github.mjs", siteDir, "8790"], { cwd: adminDir, stdio: "inherit" });
const editor = spawn(
  "npx",
  [
    "wrangler", "dev",
    "--port", "8787",
    "--ip", "127.0.0.1",
    "--local-upstream", "localhost",
    "--var", "GITHUB_API_BASE:http://127.0.0.1:8790",
    "--var", "GITHUB_TOKEN:test-token",
    "--var", "DEV_AUTH_EMAIL:practice@example.com",
  ],
  { cwd: adminDir, stdio: "inherit", shell: process.platform === "win32" },
);

console.log("\nPractice editor starting at http://127.0.0.1:8787 (fake data, nothing is published). Press Ctrl+C to stop.\n");

const stop = () => {
  mock.kill();
  editor.kill();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
mock.on("exit", stop);
editor.on("exit", stop);
