// A check that runs after every production build of the site, beside the
// first launch check (scripts/check-first-launch-record.mjs, whose readers it
// uses): the download links the build rendered are releases the site may
// offer. A hosting setting (NEXT_PUBLIC_DOWNLOAD_URL, lib/site.ts) can change
// the Mac link with no commit, and the site tests, which hold the links to the
// public channel, run on no deployment.
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { builtHomePage, macDownloadButtons, releaseRecordReader } from "./check-first-launch-record.mjs";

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
 * default) against the records in `releasesDir`: a line to print when it
 * passes, or an Error saying what to do.
 */
export function checkBuiltDownloads(buildDir, releasesDir) {
  const home = builtHomePage(buildDir);
  const problems = macChannelProblems(home, releaseRecordReader(releasesDir));
  if (problems.length) throw new Error(problems.join("\n  "));
  const versions = [...new Set(macDownloadButtons(home).map(({ version }) => version))];
  return `the Mac download the site offers, ${versions.join(", ")}, is on the public channel`;
}

// Run as a script, check the build output given (.next by default) against
// releases/ beside this file, whatever the working directory, and fail the
// build when the check fails.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const buildDir = process.argv[2] ?? fileURLToPath(new URL("../.next/", import.meta.url));
  const releasesDir = process.argv[3] ?? fileURLToPath(new URL("../releases/", import.meta.url));
  try {
    console.log(`check-built-downloads: ${checkBuiltDownloads(buildDir, releasesDir)}`);
  } catch (error) {
    console.error(`check-built-downloads: ${error.message}`);
    process.exitCode = 1;
  }
}
