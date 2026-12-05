// A check that runs after every production build of the site, beside the
// first launch check (scripts/check-first-launch-record.mjs, whose readers it
// uses): the download links the build rendered are releases the site may
// offer. A hosting setting (NEXT_PUBLIC_DOWNLOAD_URL and
// NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL, lib/site.ts) can change a download link
// with no commit, and the site tests, which hold the links to the public
// channel and to the Windows manifest, run on no deployment.
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { builtHomePage, macDownloadButtons, releaseRecordReader } from "./check-first-launch-record.mjs";
import { verifiedWindowsInstallerUrl } from "./check-release-downloads.mjs";

/**
 * The Windows download links of the home page `home`: every <a> with the class
 * os-win, which DownloadCta (components/download-cta.tsx) gives the Windows
 * button, and every link whose words are "Download for Windows", the platform
 * notes' link. Each is given with its complete link, resolved as a browser
 * follows it, and whether it is a button.
 */
function windowsDownloadLinks(home) {
  const links = [];
  for (const [, attributes, inner] of home.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const button = (attributes.match(/\sclass="([^"]*)"/i)?.[1] ?? "").split(/\s+/).includes("os-win");
    const words = inner.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    if (!button && words !== "Download for Windows") continue;
    const href = (attributes.match(/\shref="([^"]*)"/i)?.[1] ?? "").replace(/&amp;/g, "&");
    let url;
    try {
      url = new URL(href, "https://koegaki.com/").href;
    } catch {
      url = href;
    }
    links.push({ url, button });
  }
  return links;
}

/**
 * What is wrong with the Windows download links of the home page `home`,
 * given `installer`, the installer url the release check verified before the
 * build (verifiedWindowsInstallerUrl): there is a Windows download button,
 * and every Windows download link is exactly that url, link for link. Each
 * problem says what to do.
 */
export function windowsLinkProblems(home, installer) {
  const links = windowsDownloadLinks(home);
  const problems = [];
  if (!links.some(({ button }) => button)) {
    problems.push("the home page has no Windows download button (an <a> with the class os-win), so the check cannot tell what a Windows visitor gets");
  }
  // One problem for each other url, however many links name it (every button and note renders the same setting).
  const others = new Map();
  for (const { url } of links) if (url !== installer) others.set(url, (others.get(url) ?? 0) + 1);
  for (const [url, count] of others) {
    problems.push(
      `the home page's Windows download links include ${url} (${count} of ${links.length}), not the verified installer ${installer} that public/windows-updates.json offers: remove the NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL setting, or set it to that url`,
    );
  }
  return problems;
}

/**
 * What is wrong with the Mac download the home page `home` offers, given
 * `readRecord(version)`, the parsed releases/<version>.json or undefined:
 * every version a Mac download button names has a record, and no such record
 * names a channel. A record says "channel": "canary" while only the Macs that
 * opted in take its release, and Tools/promote-release.sh in the Koegaki repo
 * takes that line out when it goes to every Mac, so a Mac button naming such a
 * release would hand every visitor an early build. Each problem says what to
 * do; a link that is no Koegaki disk image is the first launch check's to name.
 */
export function macChannelProblems(home, readRecord) {
  const buttons = macDownloadButtons(home);
  if (buttons.length === 0) return ["the home page has no Mac download button (an <a> with the class os-mac), so the check cannot tell which release it offers"];
  const problems = [];
  for (const version of new Set(buttons.map((button) => button.version).filter(Boolean))) {
    const record = readRecord(version);
    if (!record) {
      problems.push(`releases/${version}.json is missing, so the Mac download the site offers, ${version}, cannot be held to the public channel`);
    } else if (Object.hasOwn(record, "channel")) {
      problems.push(
        `the Mac download the site offers, ${version}, is in the ${JSON.stringify(record.channel)} channel (releases/${version}.json), which only the Macs that opted in take: link a release every Mac takes, or promote ${version} first (Tools/promote-release.sh in the Koegaki repo)`,
      );
    }
  }
  return problems;
}

/**
 * The check of the build in `buildDir` (a `next build` output, .next by
 * default) against the records in `releasesDir` and the Windows manifest in
 * `publicDir`: a line to print when it passes, or an Error saying what to do.
 */
export function checkBuiltDownloads(buildDir, releasesDir, publicDir) {
  const home = builtHomePage(buildDir);
  const installer = verifiedWindowsInstallerUrl(publicDir);
  const problems = [...macChannelProblems(home, releaseRecordReader(releasesDir)), ...windowsLinkProblems(home, installer)];
  if (problems.length) throw new Error(problems.join("\n  "));
  const versions = [...new Set(macDownloadButtons(home).map(({ version }) => version))];
  return `the Mac download the site offers, ${versions.join(", ")}, is on the public channel, and every Windows download link is the verified installer ${installer}`;
}

// Run as a script, check the build output given (.next by default) against
// releases/ and public/ beside this file, whatever the working directory, and
// fail the build when the check fails.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const buildDir = process.argv[2] ?? fileURLToPath(new URL("../.next/", import.meta.url));
  const releasesDir = process.argv[3] ?? fileURLToPath(new URL("../releases/", import.meta.url));
  const publicDir = process.argv[4] ?? fileURLToPath(new URL("../public/", import.meta.url));
  try {
    console.log(`check-built-downloads: ${checkBuiltDownloads(buildDir, releasesDir, publicDir)}`);
  } catch (error) {
    console.error(`check-built-downloads: ${error.message}`);
    process.exitCode = 1;
  }
}
