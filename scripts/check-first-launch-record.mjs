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
import { githubAssetUrl } from "./release-assets.mjs";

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

/**
 * Every place the site says what the website download does on a new Mac (its first launch download and the cleanup
 * model download that follows it): the source file, the page, and the section headings or FAQ questions there. The
 * failure names only these, never a sentence, so it cannot go stale when the copy is reworded; the site tests check
 * each heading on the built page.
 */
export const PLACES_TO_REWRITE = Object.freeze([
  { file: "app/privacy/page.tsx", path: "/privacy", headings: ["The website download"] },
  { file: "components/faq.tsx", path: "/", headings: ["Does it need the internet?"] },
  { file: "lib/pages.ts", path: "/mac", headings: ["The speech model runs on your Mac", "Does it need an internet connection?"] },
  {
    file: "lib/pages.ts",
    path: "/offline-dictation",
    headings: ["Why most dictation stops working offline", "What still uses the network", "Can I use it in a corporate environment that blocks unknown services?"],
  },
]);

/** How the failure names a place of PLACES_TO_REWRITE. */
export const placeToRewrite = ({ file, path, headings }) => `${file}: ${path}, under ${headings.map((heading) => `"${heading}"`).join(" and ")}`;

/** What a fact means, in words. */
const DOES = { downloads: "downloads its speech model on first launch", asks: "asks before its first model download" };

/**
 * The Mac download buttons of `home`: every <a> carrying the class os-mac,
 * which DownloadCta (components/download-cta.tsx) gives the Mac button and CSS
 * shows on a Mac. Spans carry the class too, so only anchors are read. Each
 * button is given with its complete link (query and fragment included, as a
 * browser follows it) and the version its file name names, which is undefined
 * when the link is not a Koegaki disk image. A link elsewhere on the page, a
 * disk image or not, is not a Mac download button and is not read.
 */
export function macDownloadButtons(home) {
  const buttons = [];
  for (const [tag] of home.matchAll(/<a\b[^>]*>/gi)) {
    const classes = tag.match(/\sclass="([^"]*)"/i)?.[1] ?? "";
    if (!classes.split(/\s+/).includes("os-mac")) continue;
    const href = (tag.match(/\shref="([^"]*)"/i)?.[1] ?? "").replace(/&amp;/g, "&");
    let url;
    try {
      url = new URL(href, "https://koegaki.com/");
    } catch {
      url = undefined;
    }
    buttons.push({ tag, url: url?.href ?? href, version: url?.pathname.match(/\/Koegaki-(\d+\.\d+\.\d+)\.dmg$/)?.[1] });
  }
  return buttons;
}

/**
 * What is wrong with the build whose home page is `home`: `readRecord(version)`
 * gives the parsed releases/<version>.json or undefined, `facts` is the parsed
 * first launch facts file, and `copy` is what the site's copy was written for.
 * Every Mac download button must link the one disk image the release record
 * names, link for link. Every problem says what to do.
 */
export function firstLaunchRecordProblems(home, readRecord, facts, copy = SITE_COPY_FIRST_LAUNCH) {
  const buttons = macDownloadButtons(home);
  if (buttons.length === 0) return ["the home page has no Mac download button (an <a> with the class os-mac), so the check cannot tell what a new Mac gets"];
  const broken = buttons.filter(({ version }) => !version);
  if (broken.length) return broken.map(({ tag, url }) => `the Mac download button ${tag} links ${url}, which is not a Koegaki disk image`);
  const links = [...new Set(buttons.map(({ url }) => url))];
  if (links.length !== 1) return [`the home page's Mac download buttons link ${links.length} different disk images (${links.join(", ")}): every one must link the same`];
  const [{ url, version }] = buttons;
  // The canonical asset path, the rule the site tests hold every release link to (scripts/release-assets.mjs): the
  // release folder's version is the file name's, on GitHub, so a disk image under another release's folder fails
  // even where its record names the same link.
  const canonical = githubAssetUrl(version, "dmg");
  if (url !== canonical) return [`the Mac download the site offers, ${url}, is not the GitHub release asset of ${version}, ${canonical}`];
  const record = readRecord(version);
  if (!record) return [`releases/${version}.json is missing: the Mac download the site offers, ${url}, has no release record`];
  if (record.version !== version) return [`releases/${version}.json names version ${JSON.stringify(record.version)}, not ${version}, the version the Mac download the site offers names (${url})`];
  const recorded = record.artifacts?.dmg?.url;
  if (typeof recorded !== "string") return [`releases/${version}.json names no disk image, but the site offers one: ${url}`];
  if (recorded !== url) return [`the Mac download the site offers, ${url}, is not the disk image releases/${version}.json names, ${recorded}`];
  if (!Object.hasOwn(facts, version)) {
    return [
      `${FACTS_FILE} has no line for ${version}: add "${version}": "downloads" or "asks", what ${version} does on a new Mac. To tell which, use a new macOS user account or a clean virtual machine that has never run Koegaki and holds no Koegaki model, on a working connection, and see whether the build downloads at once or asks first. A hint, not proof: a build that can ask holds Sources/KoegakiMacKit/FirstDownloadQuestion.swift at its tag, mac-v${version}`,
    ];
  }
  const fact = facts[version];
  if (!FIRST_LAUNCH_VALUES.includes(fact)) return [`${FACTS_FILE} says ${version} is ${JSON.stringify(fact)}, not "downloads" or "asks"`];
  if (fact === copy) return [];
  return [
    `the Mac download the site offers, ${version}, ${DOES[fact]} (${FACTS_FILE}), but the site's copy says a new Mac ${DOES[copy]} (SITE_COPY_FIRST_LAUNCH in scripts/check-first-launch-record.mjs). Rewrite every place, then set SITE_COPY_FIRST_LAUNCH to "${fact}":\n    ${PLACES_TO_REWRITE.map(placeToRewrite).join("\n    ")}`,
  ];
}

/**
 * The facts of the raw text `text` of the facts file `name`. A JSON reader
 * keeps only the last of two lines for one version, so a repeat would pass or
 * fail by the order of its lines; the top level keys are read from the text
 * itself (string by string, escapes included, nested objects skipped) and a
 * version named twice is refused, named in the error.
 */
export function readFirstLaunchFacts(text, name = FACTS_FILE) {
  const facts = JSON.parse(text);
  if (facts === null || typeof facts !== "object" || Array.isArray(facts)) throw new Error(`${name} is not an object of Mac versions`);
  const seen = new Set();
  let depth = 0;
  let keyNext = false;
  for (let at = 0; at < text.length; at++) {
    const char = text[at];
    if (char === '"') {
      let end = at + 1;
      while (text[end] !== '"') end += text[end] === "\\" ? 2 : 1;
      if (depth === 1 && keyNext) {
        const key = JSON.parse(text.slice(at, end + 1));
        if (seen.has(key)) throw new Error(`${name} names ${key} more than once: keep one line for ${key}`);
        seen.add(key);
        keyNext = false;
      }
      at = end;
    } else if (char === "{" || char === "[") {
      // A string that opens an object or follows a comma is a key; only those at the top level are counted.
      depth += 1;
      keyNext = true;
    } else if (char === "}" || char === "]") {
      depth -= 1;
    } else if (char === ",") {
      keyNext = true;
    }
  }
  return facts;
}

/**
 * The reader of the release records in `releasesDir`: for a version, the
 * parsed releases/<version>.json, or undefined when there is none. The checks
 * after the build share it (scripts/check-built-downloads.mjs too).
 */
export const releaseRecordReader = (releasesDir) => (version) => {
  const file = join(releasesDir, `${version}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
};

/** The home page of the build in `buildDir` (a `next build` output), read for the checks that run after the build. */
export function builtHomePage(buildDir) {
  const homeFile = join(buildDir, "server", "app", "index.html");
  if (!existsSync(homeFile)) throw new Error(`${homeFile} is missing: run this after next build, on its output`);
  return readFileSync(homeFile, "utf8");
}

/**
 * The check of the build in `buildDir` (a `next build` output, .next by
 * default) against the records in `releasesDir` and the facts in `factsFile`:
 * a line to print when it passes, or an Error saying what to do.
 */
export function checkFirstLaunchRecord(buildDir, releasesDir, factsFile, copy = SITE_COPY_FIRST_LAUNCH) {
  const home = builtHomePage(buildDir);
  if (!existsSync(factsFile)) throw new Error(`${factsFile} is missing: it holds what each Mac version does on first launch`);
  const problems = firstLaunchRecordProblems(home, releaseRecordReader(releasesDir), readFirstLaunchFacts(readFileSync(factsFile, "utf8"), factsFile), copy);
  if (problems.length) throw new Error(problems.join("\n  "));
  const [{ version }] = macDownloadButtons(home);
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
