# Game typography

The game uses the Normalidad Compact web fonts from the Energy+ visual guide
(page 28, web archive). Supply these three private build inputs in this directory
before starting Vite or building a release. Copy the original WOFF2 files without
converting them; do not commit the fonts, archive or purchase documents.

| Original | Local name |
| --- | --- |
| Normalidad Compact-Light-Web.woff2 | normalidad-compact-light.woff2 |
| Normalidad Compact-Regular-Web.woff2 | normalidad-compact-regular.woff2 |
| Normalidad Compact-Medium-Web.woff2 | normalidad-compact-medium.woff2 |

The [game stylesheet](../../src/index.css) maps the faces to 300, 400 and 500.
Arial is a fallback only. The [build plugin](../../scripts/optimized-fonts.ts)
subsets the three faces. The [share renderer](../../scripts/share-pages.ts)
uses the same web sources for JPEGs and embeds subsets in standalone HTML.

The public media archive still contains Roboto Condensed under the original
normalidad-proxy names for tooling and tests only. [OFL-Roboto.txt](OFL-Roboto.txt)
applies to Roboto Condensed, not to Normalidad. Public media hydration does not
supply the private fonts; provision them separately on a clean build host.
The [deployment workflow](../../.github/workflows/deploy.yml) joins three base64
chunks per weight from repository secrets and verifies each file before building.
