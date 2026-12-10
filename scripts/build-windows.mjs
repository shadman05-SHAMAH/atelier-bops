import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build as buildElectron, Platform } from "electron-builder";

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
const builderConfig = { ...pkg.build };
// This is an artifact-only build; upstream GitHub release and platform settings target another repo.
builderConfig.publish = null;
builderConfig.win = null;
// Relay/runner binaries are optional and aren't in a source checkout. Include them when present.
builderConfig.extraResources = builderConfig.extraResources.filter((resource) => existsSync(resolve(root, resource.from)));
// Use the API directly so the Windows target is selected separately from config.win.
await buildElectron({ targets: Platform.WINDOWS.createTarget("nsis"), config: builderConfig });
console.log("Windows installer created in dist-desktop.");
