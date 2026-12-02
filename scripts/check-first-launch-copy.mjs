// The check Vercel runs after every build of the site (vercel.json): the
// privacy page's words about the first model download, held to the Mac
// download the home page of that same build offers.
//
// From Mac 1.13.14 both Mac editions ask before their first model download: a
// new install requests no model file until the person chooses Download on
// Home or picks a speech model in Settings (Koegaki spec
// 2026-11-23-first-launch-download-ask; FirstDownloadQuestion.swift at Koegaki
// a2d5ee9c, which reads no edition; the tag mac-v1.13.13 does not hold it).
// The Mac App Store edition ships 1.13.14, so its section says so. The website
// download says its first launch downloads the speech model, which stays true
// for a new Mac only while the Mac download the site offers is older than
// 1.13.14. The offered download can move by the hosting settings alone
// (NEXT_PUBLIC_DOWNLOAD_URL, lib/site.ts), where no site test runs, so this
// check reads what the build itself rendered: the Mac download links of its
// home page and the sections of its privacy page. A build whose words no longer
// fit the download it offers fails, saying what to rewrite.
//
// The check is a tripwire on agreed phrases, not a reading of the prose: the
// website download's first launch download is FIRST_LAUNCH_ALL, and a Mac that
// asks first says MAC_ASK. A rewrite keeps these phrases or changes them here,
// with the site tests that hold them.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The first Mac release that asks before its first model download, in both editions (Koegaki a2d5ee9c, #399). */
export const MAC_ASKS_FROM = "1.13.14";
/** The website download's first launch download, said of every platform while no offered download asks first. */
export const FIRST_LAUNCH_ALL = "On first launch, Koegaki downloads its speech model";
/** What a Mac that asks first does, in the words of the privacy page. */
export const MAC_ASK = "requests no model file until you choose Download";
/** The privacy page's section headings this check reads. */
export const NETWORK_HEADING = "When it uses the network";
export const WEBSITE_HEADING = "The website download";
export const STORE_HEADING = "The Mac App Store edition";

/** The inline tags a browser lays out within a run of text, so they read as nothing. */
export const INLINE_TAG = "(?:a|abbr|b|code|em|i|kbd|mark|small|span|strong|sub|sup)";

/** The entities React and the meta tags write, decoded. */
function decodeEntities(text) {
  return text
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/**
 * Markup's text as a browser lays it out: no scripts or styles; a comment,
 * React's text separator (<!-- -->) among them, is nothing; an inline tag is
 * nothing; every other tag ends a run of text and reads as a space; the
 * entities React writes are decoded; whitespace is collapsed.
 */
export function renderedText(markup) {
  return decodeEntities(
    markup
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(new RegExp(String.raw`</?${INLINE_TAG}\b[^>]*>`, "gi"), "")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ");
}

/**
 * The text of the page's <section> whose heading reads `heading`, without the
 * heading, or null when there is none. The whole section is read, however
 * many paragraphs it holds and wherever it stands on the page, the last
 * section included.
 */
export function sectionText(html, heading) {
  for (const [, section] of html.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g)) {
    const title = section.match(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/);
    if (title && renderedText(title[2]).trim() === heading) return renderedText(section.replace(title[0], " ")).trim();
  }
  return null;
}

/** A text's sentences, split where a sentence ends. */
const sentencesOf = (text) => text.split(/(?<=[.!?])\s+/);

/** The Mac version a download link names, or undefined. */
export function versionOfMacLink(url) {
  return url?.match(/\/Koegaki-(\d+\.\d+\.\d+)\.dmg$/)?.[1];
}

/** Below zero, zero or above zero as version a is below, equal to or above b, part by part. */
export function compareVersions(a, b) {
  const [x, y] = [a, b].map((version) => version.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0) ? -1 : 1;
  }
  return 0;
}

/**
 * What the privacy page `html` says that does not fit `offered`, the Mac
 * version the site offers, with `linux` whether the site offers Linux too.
 * Every problem says what to rewrite.
 *
 * Before MAC_ASKS_FROM: the website download section says FIRST_LAUNCH_ALL,
 * and neither it nor the network section says a Mac asks first. From
 * MAC_ASKS_FROM: neither says FIRST_LAUNCH_ALL; one of them says MAC_ASK of
 * the Mac; and the website download section still says, of Windows (and of
 * Linux when it is offered), that the first launch downloads the speech
 * model, since those apps do not ask. Whatever the version, the Mac App Store
 * section says MAC_ASK: the store ships 1.13.14.
 */
export function firstLaunchCopyProblems(offered, html, { linux }) {
  if (!/^\d+\.\d+\.\d+$/.test(offered ?? "")) return [`no Mac version to hold the privacy page to (${JSON.stringify(offered)})`];
  const network = sectionText(html, NETWORK_HEADING);
  const website = sectionText(html, WEBSITE_HEADING);
  const store = sectionText(html, STORE_HEADING);
  const missing = [
    [NETWORK_HEADING, network],
    [WEBSITE_HEADING, website],
    [STORE_HEADING, store],
  ].filter(([, text]) => text === null);
  if (missing.length) return missing.map(([heading]) => `the privacy page has no section headed "${heading}"`);
  const problems = [];
  if (!store.includes(MAC_ASK)) {
    problems.push(`the "${STORE_HEADING}" section does not say a new install ${MAC_ASK}, as the store's 1.13.14 does`);
  }
  const forWebsite = `${network} ${website}`;
  if (compareVersions(offered, MAC_ASKS_FROM) < 0) {
    if (!website.includes(FIRST_LAUNCH_ALL)) {
      problems.push(`the Mac download the site offers, ${offered}, downloads its speech model on first launch, but the "${WEBSITE_HEADING}" section does not say "${FIRST_LAUNCH_ALL}"`);
    }
    if (forWebsite.includes(MAC_ASK)) {
      problems.push(`the Mac download the site offers, ${offered}, does not ask before its first model download, but the privacy page says, outside the "${STORE_HEADING}" section, that it ${MAC_ASK}`);
    }
    return problems;
  }
  if (forWebsite.includes(FIRST_LAUNCH_ALL)) {
    problems.push(`the Mac download the site offers, ${offered}, asks before its first model download, but the privacy page still says "${FIRST_LAUNCH_ALL}" of every platform: rewrite it so a new Mac ${MAC_ASK}, and the site tests that pin it`);
  }
  if (!forWebsite.includes(MAC_ASK)) {
    problems.push(`the Mac download the site offers, ${offered}, asks before its first model download, but neither the "${NETWORK_HEADING}" nor the "${WEBSITE_HEADING}" section says a new Mac ${MAC_ASK}`);
  }
  const platforms = linux ? ["Windows", "Linux"] : ["Windows"];
  const saysFirstLaunch = (sentence) => /\bfirst launch\b/.test(sentence) && /\bdownloads? its speech model\b/.test(sentence);
  if (!sentencesOf(website).some((sentence) => saysFirstLaunch(sentence) && platforms.every((name) => sentence.includes(name)))) {
    problems.push(`the "${WEBSITE_HEADING}" section does not say that on ${platforms.join(" and ")} the first launch downloads its speech model, which those apps still do`);
  }
  return problems;
}

/**
 * What a build's pages say that does not fit the Mac download its home page
 * offers: `home` and `privacy` are the prerendered home and privacy pages.
 * The home page must offer exactly one Mac version; it offers Linux when it
 * links a deb.
 */
export function firstLaunchBuildProblems(home, privacy) {
  const versions = [...new Set([...home.matchAll(/href="([^"]+\.dmg)"/g)].map(([, url]) => versionOfMacLink(url) ?? url))];
  if (versions.length !== 1) {
    return { offered: undefined, problems: [`the home page offers ${versions.length} Mac downloads (${versions.join(", ") || "none"}), so the privacy page cannot be held to the one a new Mac gets`] };
  }
  const [offered] = versions;
  return { offered, problems: firstLaunchCopyProblems(offered, privacy, { linux: /href="[^"]+-amd64\.deb"/.test(home) }) };
}

/**
 * The check of the build in `buildDir` (a `next build` output, .next on
 * Vercel): a line to print when the privacy page fits the offered Mac
 * download, or an Error listing what to rewrite.
 */
export function checkFirstLaunchCopy(buildDir) {
  const page = (name) => {
    const file = join(buildDir, "server", "app", name);
    if (!existsSync(file)) throw new Error(`${file} is missing: run this after next build, on its output`);
    return readFileSync(file, "utf8");
  };
  const { offered, problems } = firstLaunchBuildProblems(page("index.html"), page("privacy.html"));
  if (problems.length) throw new Error(`the privacy page does not fit the Mac download the site offers:\n  ${problems.join("\n  ")}`);
  return `the privacy page's first download words fit the Mac download the site offers, ${offered}`;
}

// Run as a script, check the build output given, .next by default, beside
// this file's repository whatever the working directory, and fail the build
// when the check fails.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(`check-first-launch-copy: ${checkFirstLaunchCopy(process.argv[2] ?? fileURLToPath(new URL("../.next/", import.meta.url)))}`);
  } catch (error) {
    console.error(`check-first-launch-copy: ${error.message}`);
    process.exitCode = 1;
  }
}
