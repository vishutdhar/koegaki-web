// Where a release's files are served from: each is an asset of the GitHub
// release of its own version, under a name that carries that version. The site
// tests hold every record and link to this, and the first launch check after
// every build holds the offered Mac download to it.

/** Where the GitHub releases of Koegaki serve their assets. */
export const GITHUB_DOWNLOAD = "https://github.com/vishutdhar/koegaki-releases/releases/download";

/** The name of each kind of asset ("dmg", "exe" or "deb") of a version. */
export const ASSET_NAME = Object.freeze({
  dmg: (version) => `Koegaki-${version}.dmg`,
  exe: (version) => `Koegaki-${version}-setup.exe`,
  deb: (version) => `Koegaki-${version}-amd64.deb`,
});

/** The one url a GitHub release asset of this version and kind ("dmg", "exe" or "deb") is served from. */
export const githubAssetUrl = (version, kind) => `${GITHUB_DOWNLOAD}/v${version}/${ASSET_NAME[kind](version)}`;
