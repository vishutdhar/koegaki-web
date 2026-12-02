// The check Vercel runs after every build of the site (vercel.json), and npm
// test after its own: the Mac download the built home page offers must have a
// release record that says what that version does on first launch, and the
// site's copy must have been written for that.
//
// From Mac 1.13.14 a new install asks before its first model download, in both
// editions (Koegaki spec 2026-11-23-first-launch-download-ask; tag mac-v1.13.13
// does not hold it). The site's copy says the website download's first launch
// downloads the speech model, which is true only while the Mac download it
// offers does that. The offered download can move by the hosting settings
// alone (NEXT_PUBLIC_DOWNLOAD_URL, lib/site.ts), and a later version can ship
// older code (a forward rollback), so the check reads no wording and no version
// order: it reads the download the build's home page offers and the record of
// that version, whose "firstLaunch" says "downloads" or "asks". The copy states
// what it was written for in SITE_COPY_FIRST_LAUNCH below. A build whose offered
// Mac download does something else fails, naming every place to rewrite.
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

/** The values a Mac release record's "firstLaunch" may hold. */
export const FIRST_LAUNCH_VALUES = Object.freeze(["downloads", "asks"]);

/** Every place the site says what the website download does on a new Mac. */
export const PLACES_TO_REWRITE = Object.freeze([
  'app/privacy/page.tsx: the "The website download" section ("On first launch, Koegaki downloads its speech model", and the cleanup model that follows it)',
  'lib/pages.ts: the /mac page ("The model downloads once, on first launch", and its network answer), the /offline-dictation page (its first launch sentences, and the "and nowhere else" model answer)',
  "components/faq.tsx: the home page's network answer (the speech model download on first launch, and the cleanup model download that follows it)",
  "lib/compare.ts: the comparison rows and answers that describe the first download",
]);

/** What a record value means, in words. */
const DOES = { downloads: "downloads its speech model on first launch", asks: "asks before its first model download" };

/**
 * The Mac versions the rendered download anchors of `home` offer: every <a>
 * whose own href, read as a URL, has a path ending in .dmg. Only an anchor's
 * href is read (a data attribute is not a link), and the path is read without
 * its query, so a query string cannot hide a link.
 */
export function offeredMacVersions(home) {
  const versions = new Set();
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
    if (version) versions.add(version);
    else problems.push(`the home page links a disk image whose name gives no version: ${href}`);
  }
  return { versions: [...versions], problems };
}

/**
 * What is wrong with the build whose home page is `home`: `readRecord(version)`
 * gives the parsed releases/<version>.json or undefined, and `copy` is what the
 * site's copy was written for. Every problem says what to do.
 */
export function firstLaunchRecordProblems(home, readRecord, copy = SITE_COPY_FIRST_LAUNCH) {
  const { versions, problems } = offeredMacVersions(home);
  if (problems.length) return problems;
  if (versions.length !== 1) {
    return [`the home page offers ${versions.length} Mac versions (${versions.join(", ") || "none"}), so the check cannot tell which one a new Mac gets`];
  }
  const [version] = versions;
  const record = readRecord(version);
  if (!record) return [`releases/${version}.json is missing: the Mac download the site offers, ${version}, has no record to say what it does on first launch`];
  if (!("firstLaunch" in record)) {
    return [`releases/${version}.json has no "firstLaunch": add "downloads" or "asks", what ${version} does on a new Mac, checked against the build`];
  }
  if (!FIRST_LAUNCH_VALUES.includes(record.firstLaunch)) {
    return [`releases/${version}.json says "firstLaunch": ${JSON.stringify(record.firstLaunch)}, not "downloads" or "asks"`];
  }
  if (record.firstLaunch === copy) return [];
  return [
    `the Mac download the site offers, ${version}, ${DOES[record.firstLaunch]} (releases/${version}.json), but the site's copy says a new Mac ${DOES[copy]} (SITE_COPY_FIRST_LAUNCH in scripts/check-first-launch-record.mjs). Rewrite every place, then set SITE_COPY_FIRST_LAUNCH to "${record.firstLaunch}":\n    ${PLACES_TO_REWRITE.join("\n    ")}`,
  ];
}

/**
 * The check of the build in `buildDir` (a `next build` output, .next on
 * Vercel) against the records in `releasesDir`: a line to print when it
 * passes, or an Error saying what to do.
 */
export function checkFirstLaunchRecord(buildDir, releasesDir, copy = SITE_COPY_FIRST_LAUNCH) {
  const homeFile = join(buildDir, "server", "app", "index.html");
  if (!existsSync(homeFile)) throw new Error(`${homeFile} is missing: run this after next build, on its output`);
  const readRecord = (version) => {
    const file = join(releasesDir, `${version}.json`);
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
  };
  const home = readFileSync(homeFile, "utf8");
  const problems = firstLaunchRecordProblems(home, readRecord, copy);
  if (problems.length) throw new Error(problems.join("\n  "));
  const [version] = offeredMacVersions(home).versions;
  return `the Mac download the site offers, ${version}, ${DOES[copy]}, as the site's copy says`;
}

// Run as a script, check the build output given (.next by default) against
// releases/ beside this file, whatever the working directory, and fail the
// build when the check fails.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const buildDir = process.argv[2] ?? fileURLToPath(new URL("../.next/", import.meta.url));
  const releasesDir = process.argv[3] ?? fileURLToPath(new URL("../releases/", import.meta.url));
  try {
    console.log(`check-first-launch-record: ${checkFirstLaunchRecord(buildDir, releasesDir)}`);
  } catch (error) {
    console.error(`check-first-launch-record: ${error.message}`);
    process.exitCode = 1;
  }
}
