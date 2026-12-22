#!/usr/bin/env node
/**
 * env-probe.mjs — 1-shot cross-platform host fingerprint (<1s).
 * Outputs a compact 6-line HOST FACTS block for parent->child delegation briefs.
 * Zero repo-specific hardcoding; works on Windows, macOS, and Linux.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";

function probe(cmd, args = ["--version"]) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 3000,
      windowsHide: true,
    }).trim();
    const first = out.split(/\r?\n/)[0] || "";
    return { ok: true, out: first };
  } catch (err) {
    return { ok: false, code: err?.status ?? err?.code ?? "err" };
  }
}

function detectPython() {
  const candidates =
    process.platform === "win32"
      ? [
          ["py", ["-3", "--version"], "py -3 (avoid bare python/python3 Store stubs; if using -I, note it strips CWD from sys.path)"],
          ["python3", ["--version"], "python3"],
          ["python", ["--version"], "python"],
        ]
      : [
          ["python3", ["--version"], "python3"],
          ["python", ["--version"], "python"],
        ];
  const broken = [];
  for (const [bin, args, label] of candidates) {
    const r = probe(bin, args);
    if (r.ok && /Python\s+3\./i.test(r.out)) {
      const note = broken.length ? ` (avoid: ${broken.join(", ")})` : "";
      return `${label} [${r.out}]${note}`;
    }
    broken.push(`${bin}:${r.code}`);
  }
  return `NONE (${broken.join(", ")})`;
}

function detectShells() {
  const shells = [];
  if (process.platform === "win32") {
    const gitBashPaths = [
      "C:\\Program Files\\Git\\bin\\bash.exe",
      "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
    ];
    const gb = gitBashPaths.find((p) => existsSync(p));
    if (gb) shells.push(`Git Bash (${gb}; use MSYS_NO_PATHCONV=1 for /flags or cloud /paths)`);
    const pwsh = probe("pwsh", ["-NoProfile", "-Command", "$PSVersionTable.PSVersion.ToString()"]);
    const winps = probe("powershell", ["-NoProfile", "-Command", "$PSVersionTable.PSVersion.ToString()"]);
    if (pwsh.ok) shells.push(`pwsh ${pwsh.out}`);
    if (winps.ok) shells.push(`powershell ${winps.out}`);
  } else {
    const bash = probe("bash", ["--version"]);
    if (bash.ok) shells.push("bash");
    const zsh = probe("zsh", ["--version"]);
    if (zsh.ok) shells.push("zsh");
  }
  return shells.join(" | ") || "default";
}

function detectTools() {
  const list = ["git", "rg", "jq", "curl", "ssh", "gh"];
  const present = [];
  const absent = [];
  for (const t of list) {
    const r = probe(t, t === "ssh" ? ["-V"] : ["--version"]);
    if (r.ok || (t === "ssh" && r.code === 0)) present.push(t);
    else absent.push(t);
  }
  return `present=[${present.join(",")}] absent=[${absent.join(",")}]`;
}

const repoRoot = (() => {
  const r = probe("git", ["rev-parse", "--show-toplevel"]);
  return r.ok ? r.out : process.cwd();
})();

const lines = [
  "HOST FACTS (verified by env-probe — do not re-probe):",
  `- OS: ${process.platform}/${process.arch} (${os.release()}) | CWD: ${process.cwd()} | GitRoot: ${repoRoot}`,
  `- Shells: ${detectShells()}`,
  `- Runtimes: node ${process.version} | python: ${detectPython()}`,
  `- CLI tools: ${detectTools()}`,
  `- Rule: Use node or verified python for N>=3 loops, JSON, and HTTP fan-out; never guess missing CLIs.`,
];

console.log(lines.join("\n"));
