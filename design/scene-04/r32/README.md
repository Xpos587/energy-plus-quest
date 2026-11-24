# Scene 4 / R32 — Petr’s cargo vessel

The small vessel stays at Petr’s berth. The open, forward cargo deck, crates, mooring lines, fenders, hull and cargo-label anchor are unchanged. The approved stern addition uses the existing four orthographic camera projections; it is not a scaled cut-out of the main barge.

## Decision ledger (23 November)

| Look | Change | Review |
|---|---|---|
| A | Low sea-green wheelhouse, aft engine casing and pennant | Shape liked. **Not accepted**: the palette/rendering did not match the painted fleet. |
| B | Taller bridge with a sand-coloured roof | Comparison alternative; retained as a generator option, not a runtime layer. |
| Fleet | A’s low silhouette; warm white walls, saturated blue roof, dark window band, navy ink and an orange-banded funnel | Supervisor accepted the fleet revision after reviewing the 390 px choice and 1440 px Petr result; promoted all 14 approved surfaces. |

**Method/cost:** local Pillow/NumPy projection and compositing; zero model calls, zero paid retries. The hull is already drawn into both `plate.webp` and `occluder.webp`; updating only the plate would let the old foreground paint over the wheelhouse. No new network request or runtime layer is needed. The main red pipe barge is unchanged.

**Earlier art:** `design/scene-04/blender-v6/quay.py:622–676` describes r10’s intentionally long, low, cabinless cargo pontoon, 0.9 m freeboard, and existing pallets/bollards. `design/scene-04/stylized-v7/compose.py` (commit `31eb052`) registered that painted revision to Blender. `design/scene-04/results-v8/README.md` distinguishes the captured outcomes from the native Blender poses. The earlier cabin reading too small comes from the client call, not from a located historical render or measurement.

## Rebuild

From the repository root, with Python, Pillow and NumPy:

```sh
python scripts/scene4-painted/petr-vessel.py fleet .tmp-work/s4-call-2311/fleet-export
```

Use `plain` to restore the exact decoded pixels of the original unmodified berth. `A` and `B` use the same generator and narrow clean source patches in `clean-berth/`. Each patch only includes the region needed to restore its original pixels before applying a look. Do not re-create these inputs from plates with an existing wheelhouse. Output is never promoted automatically. The original `wide`, `desk`, `mid`, `tall` plate/occluder dimensions are preserved. The 3 full outcome stills use the wide drawing at its native density. The rail versions are crops of the mid drawing: `(-939,-66)` for remote/rush, `(-961,-77)` for Petr in 2× pixels (SIFT: 634/622/604 inliers respectively). Their crop, cargo label and final frame are preserved. The live result uses the live desk composition, **not** these stills. The four `petrCargo` anchors still target the original bow crates; the existing walk masks do not overlap the addition.

Current local visual evidence: `.tmp-work/s4-call-2311/review/desk-candidates.jpg` (A/B), `fleet-comparison.jpg` (revised look next to main barge), `fleet-all-formats.jpg` (every plate and alpha mask), `fleet-all-stills.jpg` (six stills). `local-before-network.json` and `live-before-network.json` record missing animation layers with disabled HTTP cache, 400 ms RTT, 400 kb/s. The matching local after probe found no visible undecoded animation image. These probes sample animation frames, not whole-device frame-rate guarantees.

[Promotion receipt](receipts.json): before/after SHA-256, original dimensions, byte sizes and the exact bounds of the changed decoded RGBA pixels. All original decoded pixels outside the stern addition are identical (lossless encoding, including the alpha channel). Lossless result-still masters are larger; the result screen does not request those files.

The edited source plates/occluders (29.5 MB) and six stills (25.6 MB) are lossless to avoid a second lossy pass over the original illustration; the former plates/occluders were 12.2 MB and the former stills 5.1 MB. Production serves its optimized, content-hashed assets. No new file request was added for the wheelhouse.

Production check: a full unmodified-config Vite build reproduced 27 sampled missing suspended-gift frames and 8 late requests in Petr’s original run. After promotion, the full build had **zero missing sampled layers and zero new image requests after confirmation** in each of rush, Petr and remote. The runtime-only static package repeated that result for Petr. Raw receipts: `full-before-network.json`, `promoted-{rush,petr,remote}-network.json`, `packaged-petr-network.json` under the review directory above. Browser stores were local, cache disabled; no live site change.

**Final phone and network review:** markers are 1 — Иван на кран, 2 — Пётр, 3 — офис ПРУ, including their accessible names. Before the phone correction the expanded 44 px office target included 7.64 px of Ivan at 320 px and 4.47 px at 390 px; it now expands over the roof, not his head. `tests/barge-highlight.spec.ts` checks all five required viewports. See `review/{before,after}-{1440,390}-{choice,result}.jpg` in the same scratch directory. A separate read-only live Petr run found 8 late image requests and 28 sampled frames missing the suspended gift; the local production Scene 4 build recorded no late images or missing layers for any branch (`review/recheck-{live,local-petr,local-rush,local-remote}-network.json`).
