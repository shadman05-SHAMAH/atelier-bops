import "server-only";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Windows counterpart to the Mac Keychain. DPAPI binds each value to the current Windows user;
 * only ciphertext is written to the app's user-data directory. Values travel to PowerShell over
 * stdin, never in its command line or a temporary plaintext file.
 */
const root = () => process.env.BOPS_SECRET_DIR ?? join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "Atelier Studio", "secrets");
const fileFor = (account: string) => join(root(), `${createHash("sha256").update(account).digest("hex")}.dpapi`);

const protectScript = [
  "$raw = [Console]::In.ReadToEnd()",
  "Add-Type -AssemblyName System.Security",
  "$bytes = [Text.Encoding]::UTF8.GetBytes($raw)",
  "$cipher = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)",
  "[Console]::Out.Write([Convert]::ToBase64String($cipher))",
].join("; ");

const unprotectScript = [
  "$raw = [Console]::In.ReadToEnd()",
  "Add-Type -AssemblyName System.Security",
  "$cipher = [Convert]::FromBase64String($raw.Trim())",
  "$bytes = [Security.Cryptography.ProtectedData]::Unprotect($cipher, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)",
  "[Console]::Out.Write([Convert]::ToBase64String($bytes))",
].join("; ");

function dpapi(script: string, input: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("powershell.exe", ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", script], {
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    child.once("error", reject);
    child.once("close", (code) => (code === 0 ? resolve(stdout.trim()) : reject(new Error(stderr.trim() || `DPAPI failed (${code})`))));
    child.stdin.end(input);
  });
}

export async function setWindowsSecret(account: string, value: string) {
  const cipher = await dpapi(protectScript, value);
  const file = fileFor(account);
  mkdirSync(root(), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, `${cipher}\n`, { mode: 0o600 });
  renameSync(temp, file);
}

export async function getWindowsSecret(account: string): Promise<string | null> {
  let cipher: string;
  try {
    cipher = readFileSync(fileFor(account), "utf8").trim();
  } catch {
    return null;
  }
  try {
    return Buffer.from(await dpapi(unprotectScript, cipher), "base64").toString("utf8");
  } catch {
    return null;
  }
}

export function deleteWindowsSecret(account: string) {
  rmSync(fileFor(account), { force: true });
}
