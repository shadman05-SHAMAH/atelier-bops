import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
if (process.platform !== "win32") throw new Error("Build the Windows installer on Windows (or use the windows-app GitHub Action).");
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

run("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", resolve(root, "scripts/windows-icon.ps1")]);
// The app's instrumentation module is also analyzed for Edge; on Windows, Next's Turbopack emits
// an Ecmascript transform error for its conditional Node.js instrumentation import. Webpack builds
// the same standalone output cleanly and is supported by this Next version.
run("npm", ["run", "build", "--", "--webpack"]);

const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
const build = { ...pkg.build };
// Relay/runner binaries are optional and aren't in a source checkout. Include them when present.
build.extraResources = build.extraResources.filter((resource) => existsSync(resolve(root, resource.from)));
// Avoid platform-specific config filename patterns: electron-builder interprets those
// files as Windows-only overrides and then rejects the nested `win` section.
const config = resolve(root, "builder-config.json");
writeFileSync(config, JSON.stringify(build, null, 2));
try {
  // The runner is Windows x64 and build.win.target already selects NSIS. Don't pass --win here:
  // electron-builder 26 merges that flag as a platform config override, which rejects build.win.
  run("npx", ["electron-builder", "--publish", "never", "--config", config]);
} finally {
  rmSync(config, { force: true });
}
console.log("Windows installer created in dist-desktop.");
