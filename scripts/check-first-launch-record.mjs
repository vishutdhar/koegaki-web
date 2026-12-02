// The check that runs after every production build of the site (the build
// script in package.json, which Vercel and npm test both run): the Mac
// download the built home page offers must be the disk image its release
// record names, the version must have a first launch fact, and the site's copy
// must have been written for that fact.
//
// From Mac 1.13.14 a new install asks before its first model download, in both
// editions (Koegaki spec 2026-11-23-first-launch-download-ask; the tag
// mac-v1.13.13 does not hold it). The site's copy says the website download's
// first launch downloads the speech model, which is true only while the Mac
// download it offers does that. The offered download can move by the hosting
// settings alone (NEXT_PUBLIC_DOWNLOAD_URL, lib/site.ts), and a later version
// can ship older code (a forward rollback), so the check reads no wording and
// no version order. It reads the download the build's home page offers, holds
// it to the disk image releases/<version>.json names, and reads what that
// version does on first launch from release-facts/mac-first-launch.json, a
// file kept by hand: the release publisher rewrites releases/<version>.json
// whole, so a fact kept there would be lost at the next verification. The copy
// states what it was written for in SITE_COPY_FIRST_LAUNCH below. A build whose
// offered Mac download does something else fails, naming every place to rewrite.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * What the site's copy says a new Mac does on first launch with the website
 * download: "downloads" its speech model, or "asks" before its first model
 * download. Change it only once every place in PLACES_TO_REWRITE says the new
 * behavior.
 */
export const SITE_COPY_FIRST_LAUNCH = "downloads";

/** The values a first launch fact may hold. */
export const FIRST_LAUNCH_VALUES = Object.freeze(["downloads", "asks"]);

/** The hand kept file of first launch facts, by Mac version, as the repository holds it. */
export const FACTS_FILE = "release-facts/mac-first-launch.json";

/** Every place the site says what the website download does on a new Mac. */
export const PLACES_TO_REWRITE = Object.freeze([
  'app/privacy/page.tsx: the "The website download" section ("On first launch, Koegaki downloads its speech model", and the cleanup model that follows it)',
  "components/faq.tsx: the home page's network answer (the speech model download on first launch, and the cleanup model download that follows it)",
  'lib/pages.ts: the /mac page ("The model downloads once, on first launch", and its network answer)',
  'lib/pages.ts: the /offline-dictation page (its first launch sentences, and the "and nowhere else" model answer)',
]);

/** What a fact means, in words. */
const DOES = { downloads: "downloads its speech model on first launch", asks: "asks before its first model download" };

/**
 * The Mac disk images the rendered download anchors of `home` offer: every <a>
 * whose own href, read as a URL, has a path ending in .dmg. Only an anchor's
 * href is read (a data attribute is not a link), and the path is read without
 * its query, so a query string cannot hide a link. Each link is given with the
 * version its file name names.
 */
export function offeredMacLinks(home) {
  const links = new Map();
  const problems = [];
  for (const [tag] of home.matchAll(/<a\b[^>]*>/gi)) {
    const href = tag.match(/\shref="([^"]*)"/i)?.[1];
    if (href === undefined) continue;
    let url;
    try {
      url = new URL(href.replace(/&amp;/g, "&"), "https://koegaki.com/");
    } catch {
      continue;
    }
    if (!url.pathname.toLowerCase().endsWith(".dmg")) continue;
    const version = url.pathname.match(/\/Koegaki-(\d+\.\d+\.\d+)\.dmg$/)?.[1];
    if (version) links.set(`${url.origin}${url.pathname}`, version);
    else problems.push(`the home page links a disk image whose name gives no version: ${href}`);
  }
  return { links: [...links].map(([url, version]) => ({ url, version })), problems };
}

/**
 * What is wrong with the build whose home page is `home`: `readRecord(version)`
 * gives the parsed releases/<version>.json or undefined, `facts` is the parsed
 * first launch facts file, and `copy` is what the site's copy was written for.
 * Every problem says what to do.
 */
export function firstLaunchRecordProblems(home, readRecord, facts, copy = SITE_COPY_FIRST_LAUNCH) {
  const { links, problems } = offeredMacLinks(home);
  if (problems.length) return problems;
  if (links.length !== 1) {
    return [`the home page offers ${links.length} Mac disk images (${links.map(({ url }) => url).join(", ") || "none"}), so the check cannot tell which one a new Mac gets`];
  }
  const [{ url, version }] = links;
  const record = readRecord(version);
  if (!record) return [`releases/${version}.json is missing: the Mac download the site offers, ${url}, has no release record`];
  const recorded = record.artifacts?.dmg?.url;
  let named;
  try {
    named = new URL(recorded);
  } catch {
    return [`releases/${version}.json names no disk image, but the site offers one: ${url}`];
  }
  if (record.version !== version || `${named.origin}${named.pathname}` !== url) {
    return [`the Mac download the site offers, ${url}, is not the disk image releases/${version}.json names, ${recorded}`];
  }
  if (!Object.hasOwn(facts, version)) {
    return [
      `${FACTS_FILE} has no line for ${version}: add "${version}": "downloads" or "asks". To tell which, check whether the tag mac-v${version} of the Koegaki repository holds Sources/KoegakiMacKit/FirstDownloadQuestion.swift (the question that asks first): absent, "downloads"; present, "asks"`,
    ];
  }
  const fact = facts[version];
  if (!FIRST_LAUNCH_VALUES.includes(fact)) return [`${FACTS_FILE} says ${version} is ${JSON.stringify(fact)}, not "downloads" or "asks"`];
  if (fact === copy) return [];
  return [
    `the Mac download the site offers, ${version}, ${DOES[fact]} (${FACTS_FILE}), but the site's copy says a new Mac ${DOES[copy]} (SITE_COPY_FIRST_LAUNCH in scripts/check-first-launch-record.mjs). Rewrite every place, then set SITE_COPY_FIRST_LAUNCH to "${fact}":\n    ${PLACES_TO_REWRITE.join("\n    ")}`,
  ];
}

/**
 * The check of the build in `buildDir` (a `next build` output, .next by
 * default) against the records in `releasesDir` and the facts in `factsFile`:
 * a line to print when it passes, or an Error saying what to do.
 */
export function checkFirstLaunchRecord(buildDir, releasesDir, factsFile, copy = SITE_COPY_FIRST_LAUNCH) {
  const homeFile = join(buildDir, "server", "app", "index.html");
  if (!existsSync(homeFile)) throw new Error(`${homeFile} is missing: run this after next build, on its output`);
  if (!existsSync(factsFile)) throw new Error(`${factsFile} is missing: it holds what each Mac version does on first launch`);
  const readRecord = (version) => {
    const file = join(releasesDir, `${version}.json`);
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
  };
  const home = readFileSync(homeFile, "utf8");
  const problems = firstLaunchRecordProblems(home, readRecord, JSON.parse(readFileSync(factsFile, "utf8")), copy);
  if (problems.length) throw new Error(problems.join("\n  "));
  const [{ version }] = offeredMacLinks(home).links;
  return `the Mac download the site offers, ${version}, ${DOES[copy]}, as the site's copy says`;
}

// Run as a script, check the build output given (.next by default) against
// releases/ and the facts file beside this file, whatever the working
// directory, and fail the build when the check fails.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const buildDir = process.argv[2] ?? fileURLToPath(new URL("../.next/", import.meta.url));
  const releasesDir = process.argv[3] ?? fileURLToPath(new URL("../releases/", import.meta.url));
  const factsFile = process.argv[4] ?? fileURLToPath(new URL(`../${FACTS_FILE}`, import.meta.url));
  try {
    console.log(`check-first-launch-record: ${checkFirstLaunchRecord(buildDir, releasesDir, factsFile)}`);
  } catch (error) {
    console.error(`check-first-launch-record: ${error.message}`);
    process.exitCode = 1;
  }
}
