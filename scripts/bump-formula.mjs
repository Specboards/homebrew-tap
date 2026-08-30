#!/usr/bin/env node
// Point Formula/specboards.rb at the newest published @specboards/cli.
//
// Rewrites exactly two lines, `url` and `sha256`, and nothing else. The sha is
// computed from the very tarball the new url names, in this process, so the two
// can never disagree: there is no window where the formula quotes a checksum
// copied from somewhere other than the bytes it points at. That is the whole
// reason this is a script and not a sed one-liner in the workflow.
//
// Exit codes:
//   0  the formula changed, or already matched (see the printed summary)
//   1  something was wrong; the formula is left untouched
//
// Usage:
//   node scripts/bump-formula.mjs            # bump to dist-tags.latest
//   node scripts/bump-formula.mjs 0.29.0     # bump to a specific version
//   node scripts/bump-formula.mjs --check    # report drift, write nothing

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE = "@specboards/cli";
const REGISTRY = "https://registry.npmjs.org";
const FORMULA = join(dirname(dirname(fileURLToPath(import.meta.url))), "Formula", "specboards.rb");

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const wanted = args.find((a) => !a.startsWith("-"));

function die(message) {
  console.error(`bump-formula: ${message}`);
  process.exit(1);
}

/** The registry's packument, or a clear error. A 404 here means the scope or
 *  package name is wrong, which is worth saying plainly rather than letting a
 *  JSON parse fail on an error page. */
async function fetchJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) die(`GET ${url} returned ${res.status} ${res.statusText}`);
  return res.json();
}

const packument = await fetchJson(`${REGISTRY}/${PACKAGE}`);
const version = wanted ?? packument["dist-tags"]?.latest;
if (!version) die(`the registry has no dist-tags.latest for ${PACKAGE}`);
if (!/^\d+\.\d+\.\d+$/.test(version)) die(`"${version}" is not a major.minor.patch version`);

const release = packument.versions?.[version];
if (!release) die(`${PACKAGE}@${version} is not published`);

const tarball = release.dist?.tarball;
if (!tarball) die(`${PACKAGE}@${version} has no dist.tarball`);
if (!tarball.startsWith(`${REGISTRY}/`)) die(`refusing a tarball outside ${REGISTRY}: ${tarball}`);
// The formula's url is what Homebrew fetches, so it must name the version we
// think we are shipping. A registry that redirected us elsewhere is a supply
// chain problem, not a bump.
if (!tarball.endsWith(`/cli-${version}.tgz`)) {
  die(`tarball ${tarball} does not name version ${version}`);
}

const body = Buffer.from(await (await fetch(tarball)).arrayBuffer());
const sha256 = createHash("sha256").update(body).digest("hex");

// npm's own integrity field covers the same bytes. Checking it turns a corrupt
// or truncated download into an error here instead of a mysterious checksum
// mismatch on some user's machine days later.
const integrity = release.dist?.integrity;
if (integrity?.startsWith("sha512-")) {
  const expected = integrity.slice("sha512-".length);
  const actual = createHash("sha512").update(body).digest("base64");
  if (actual !== expected) die(`downloaded tarball does not match the registry's integrity hash`);
}

const before = readFileSync(FORMULA, "utf8");

function replaceOne(text, label, pattern, replacement) {
  const matches = text.match(pattern);
  if (!matches) die(`no ${label} line in ${FORMULA}`);
  if (matches.length > 1) die(`${matches.length} ${label} lines in ${FORMULA}; expected exactly one`);
  return text.replace(pattern, replacement);
}

let after = replaceOne(before, "url", /^  url ".*"$/gm, `  url "${tarball}"`);
after = replaceOne(after, "sha256", /^  sha256 "[0-9a-f]*"$/gm, `  sha256 "${sha256}"`);

// Belt and braces: whatever the regexes did, the only lines that may differ are
// the two we meant to touch. This is what stops a future edit to this script
// from quietly rewriting the install block or the licence.
const beforeLines = before.split("\n");
const afterLines = after.split("\n");
if (beforeLines.length !== afterLines.length) {
  die(`rewrite changed the line count (${beforeLines.length} -> ${afterLines.length})`);
}
const unexpected = beforeLines
  .map((line, i) => (line === afterLines[i] ? null : line.trim().split(/\s/)[0]))
  .filter((key) => key !== null && key !== "url" && key !== "sha256");
if (unexpected.length) die(`would have changed unexpected lines: ${unexpected.join(", ")}`);

if (before === after) {
  console.log(`formula already at ${version} (${sha256.slice(0, 12)}…); nothing to do`);
  console.log(`changed=false`);
  console.log(`version=${version}`);
  process.exit(0);
}

if (checkOnly) {
  console.log(`formula is behind: would move to ${version}`);
  console.log(`changed=true`);
  console.log(`version=${version}`);
  process.exit(0);
}

writeFileSync(FORMULA, after);
console.log(`bumped to ${version}`);
console.log(`  url    ${tarball}`);
console.log(`  sha256 ${sha256}`);
console.log(`changed=true`);
console.log(`version=${version}`);
