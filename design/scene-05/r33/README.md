# Last mile · revision 33 — remote rig

The wide choice plate and four helicopter flight plates now show one upright red-and-white rig on a gravel pad instead of the leaning rig and its four small blue-roofed modules. The АБК, helipad and chums remain. Arseniy stays beside the АБК approach; for both gifts, the decoded Arseniy and remote plates differ only in his original `(816,1431)–(855,1475)` box (exclusive end).

## Edit ledger · 23 November 2026

**One paid edit in the artwork pass; zero requests during integration.** [prepare.py](prepare.py) placed two native 300 × 400 camp crops on a single 1536 × 1024 sheet. The existing `cx/gpt-image-2` edit used [paint.txt](paint.txt), high quality, no mask. The saved request at `.tmp-work/s5-layout-2311/rig/paint/camp-1.png.request.json` records submission at 18:11 UTC. [export.py](export.py) takes that saved image (`paint/camp-1.png`), resizes the two panels, colour-matches and feathers the camp polygons onto each source. The seam fix used the same saved edit; **zero additional image requests, $0 additional cost**. With `--flights-only`, the exporter skips the choice plate. It clones clean tundra from each flight’s own r22/r32 source over the left join and two obsolete house shadows, matches median RGB at each rim and tapers the blend over 46 native pixels using a distance transform. The helipad, annex roof and rig’s own short shadow stay outside the masks.

| R33 plate | Source revision (same filename) | Dimensions | WebP settings | Bytes |
|---|---|---|---|---:|
| `choice-wide.webp` | r31 | 2400 × 1800 | lossy q94, method 6 | 1,515,984 |
| `flight-boat-tall.webp` | r22 | 1672 × 2200 | lossless, method 6 | 2,753,648 |
| `flight-parcel-tall.webp` | r22 | 1672 × 2200 | lossless, method 6 | 2,964,326 |
| `flight-boat-arseniy-tall.webp` | r32 | 1672 × 2200 | lossless, method 6 | 2,754,712 |
| `flight-parcel-arseniy-tall.webp` | r32 | 1672 × 2200 | lossless, method 6 | 2,964,868 |

All source and output revisions are under `public/scene-art/lastmile-family-v1/`. The choice WebP is 39,812 bytes smaller than r31. Its lossy re-encode is not pixel-identical outside the camp. See `.tmp-work/s5-layout-2311/rig/seamfix-receipt.json` for the current flights versus their source plates; `receipt.json` is from the original artwork pass.

## Runtime review

The r31 motion sprites, interaction geometry and camera framing are unchanged. `landmarks.industry` is a camera framing region, not a hit target: the isolated rig and pad fit on both reviewed viewports without tightening that region. The r19 remote helicopter ground leg and all non-flight outcomes keep their existing artwork.

Evidence under `.tmp-work/s5-layout-2311/rig/`:

- `final-{choice,flight-alva,flight-arseniy}-{1440x900,390x844}.png`: six unmodified browser screenshots, with the camera parcel. `final-runtime.json` records viewport, route, selected image, decoded size, horizontal overflow and page errors. Alva’s screenshot precedes the ground beat; Arseniy’s shows the final flight beat.
- `flight-display-crop-2x.png` documents the **pre-fix** join: the flight crop started at `x=1240`, inside the original polygon. Its opposite edge missed two shadows.
- `seamfix-flight-*-2x.png`: four old/new pairs (old on the left). All four were visually checked: no visible vertical edge or rectangular shadow remnants. `seamfix-pixels.json` compares the decoded plates against the pre-fix r33 archive: zero changed pixels outside `(1212,1209)–(1290,1351)` and `(1467,1258)–(1620,1399)` (exclusive ends); the choice file is byte-identical.
- `seamfix-final-flight-{alva,arseniy}-{1440x900,390x844}.png`: the four corrected helicopter results, reviewed on both viewports. `seamfix-final-runtime.json` confirms the camera parcel, selected plate, zero horizontal overflow and no page errors.

## Local media handoff

**Planned, unpublished archive:** `.tmp-work/s5-layout-2311/rig/scene5-lastmile-r33.tar.gz` — **12,950,409 bytes**, SHA-256 `416906e933cc25f4e1fcafe69d7d163ddcc06e2d937c9b1c5385eabe79d1568d`. `media-artifacts.json` records this archive and all five file digests. Recreate from the checkout root:

```sh
tar --format=ustar --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=644 \
  -czf .tmp-work/s5-layout-2311/rig/scene5-lastmile-r33.tar.gz \
  public/scene-art/lastmile-family-v1/revision-33/{choice-wide,flight-boat-arseniy-tall,flight-boat-tall,flight-parcel-arseniy-tall,flight-parcel-tall}.webp
```

The r33 archive and five local file checksums verified offline. Full `media:verify` stops on unrelated `public/scene-art/lastmile-r5/` checksums; no hydration was run. No release upload or deployment.
