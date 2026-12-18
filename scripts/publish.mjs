// Publishes the site: builds it here, then pushes dist/ to the gh-pages branch, which GitHub Pages serves at
// https://shubhampotdar.github.io. (Built here, not on GitHub, because GitHub Actions jobs do not run on this account
// while it has a billing lock; GitHub's own Pages publisher still does.)
//   node scripts/publish.mjs            (refuses while a placeholder, missing video or OWED is on the page)
//   node scripts/publish.mjs --as-is    (Shubham's call: ship the page as it stands, placeholders included)
// Needs the GitHub CLI signed in (`gh auth status`) and isomorphic-git in ~/.local/opt/isogit (no Xcode tools on this Mac).
import { execFileSync, execSync } from "node:child_process";
import { cpSync, mkdtempSync, writeFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";
import fs from "node:fs";

const LIB = join(homedir(), ".local/opt/isogit/node_modules/isomorphic-git");
const git = (await import(join(LIB, "index.js"))).default;
const http = (await import(join(LIB, "http/node/index.js"))).default;
const REMOTE = "https://github.com/shubhampotdar/shubhampotdar.github.io.git";

// Only main is published. The live site must never be overwritten from a work-in-progress branch (v2 and later are
// built on their own branches and shipped by merging into main first).
const head = readFileSync(".git/HEAD", "utf8").trim();
if (head !== "ref: refs/heads/main") {
  throw new Error(`publish refused: this checkout is on "${head.replace("ref: refs/heads/", "")}", and only main is published. The live site stays as it is.`);
}

execSync("npm run build", { stdio: "inherit" });

// v3: nothing fake ships (PLAN-v3.md section 11.4): no placeholder picture, no missing video, no OWED in the page.
// Needs the preview running (npm run preview, http://localhost:4331/), which serves the dist/ just built.
if (!process.argv.includes("--as-is")) try {
  execSync("node scripts/check.mjs --only=media --ship", { stdio: "inherit" });
} catch {
  throw new Error("publish refused: the media check failed with --ship (a placeholder, a missing video or OWED). Hide the block in site.ts or send the files.");
}

const dir = mkdtempSync(join(tmpdir(), "gh-pages-"));
cpSync("dist", dir, { recursive: true });
writeFileSync(join(dir, ".nojekyll"), "");

// the privacy rule: never a phone number or the résumé in what is published
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(dir)) {
  if (/resume|\.pdf$/i.test(f)) throw new Error("résumé file in the build: " + f);
  if (/\.(html|js|css|txt|svg)$/.test(f) && /(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/.test(readFileSync(f, "utf8"))) throw new Error("phone number in " + f);
}

const files = walk(dir);
await git.init({ fs, dir, defaultBranch: "gh-pages" });
for (const f of files) await git.add({ fs, dir, filepath: f.slice(dir.length + 1) });
await git.commit({ fs, dir, message: "Publish " + new Date().toISOString(), author: { name: "Shubham Potdar", email: "22751544+shubhampotdar@users.noreply.github.com" } });
await git.addRemote({ fs, dir, remote: "origin", url: REMOTE });
const token = execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
const r = await git.push({ fs, http, dir, remote: "origin", ref: "gh-pages", force: true, onAuth: () => ({ username: "x-access-token", password: token }) });
if (!r.ok) throw new Error("push failed");
console.log("Published. Live in about a minute at https://shubhampotdar.github.io");
