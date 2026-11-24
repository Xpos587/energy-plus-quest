# Last mile · revision 32 — helicopter delivery to Arseniy

## Edit ledger · 23 November 2026

**Paid requests: 0.** The two r22 flights already contain the approved Mi-8, the correct gifts and the desired tundra painting. No model, inpainting service or upscale was needed. The old r18 Arseniy flights remained the active exception in `lastmileFlightImage`; both showed a different white patch *below* the portholes and used the older forest illustration.

[export.py](export.py) composites the full-body Arseniy from his own character card (`design/scene-01/assets/current/choices/arseniy.webp`) and a short ground shadow onto each r22 plate. He stands on the rig bank, on the approach beside the blue-roofed АБК, outside the landing circle. His blue cap, orange/navy workwear and raised hand come from the card, not a newly generated character. The scenario (`docs/scenario.md`, `11ADFA69-text`) delivers the gift and some pipes to the field together. Only the remote recipients continue to the overland leg (`056B051D`; `src/scenes/lastmile/index.ts`). No change to copy, framing or delivery sequence.

| R32 master (1672 × 2200 lossless WebP) | R22 base | Gift at the open door |
|---|---|---|
| `flight-boat-arseniy-tall.webp` | `revision-22/flight-boat-tall.webp` | Strapped blue inflatable-boat bag |
| `flight-parcel-arseniy-tall.webp` | `revision-22/flight-parcel-tall.webp` | Red box, cream ribbon and bow (camera and socks) |

Run `python design/scene-05/r32/export.py` from the checkout with Pillow and the local input media. Across **each** decoded image, only 733 pixels differ from its r22 base. They are bounded by `(816,1431)–(855,1475)` (exclusive right/bottom). Aircraft including white «3» and portholes, sling, pipes, gift, river, chums and rig are pixel-identical to the corresponding r22 plate.

## Emblem audit — active outcome images only

| Runtime branches | Unique plates | Finding / action |
|---|---|---|
| Arseniy, helicopter, boat / wrapped parcel | `revision-18/flight-{boat,parcel}-arseniy-tall.webp` | Both marks wrong; replaced in the resolver with the two r32 plates above. Originals not overwritten. |
| Alva and Khor, helicopter, flight beat, boat / wrapped parcel | `revision-22/flight-{boat,parcel}-tall.webp` | Correct curved white «3» at the nose portholes on both. Unchanged. |
| Alva and Khor, helicopter, ground beat | `revision-19/ground-{boat,alva-parcel,khor-boat,khor-parcel}.webp` | Rover, workers and recipient, no helicopter. All four unchanged. Arseniy does not reach this beat. |
| All recipients, other options | `revision-19/{robot-boat,robot-parcel,rover-parcel}.webp`, `revision-22/rover-boat.webp`, `revision-21/pipe-carrier-tall.webp` | No helicopter in any of the five plates. Unchanged. |

## Local review and media handoff

Reviewed the four final screenshots after real helicopter selection and confirmation, all result pages, image decode and arrival at «К вручению подарка» on the existing `127.0.0.1:4173` dev server. Both gift variants load r32 at both viewport sizes, with no page errors or horizontal overflow. The aircraft, entire sling, worker and field buildings fit. Arseniy is a distant worker, not a portrait (approx. 25 CSS px high on desktop and 9 px on phone).

Evidence in `.tmp-work/s5-arseniy-flight/review/`:
- `r32-{boat,camera}-{1440x900,390x844}.png` — unmodified browser screenshots. `runtime-r32.json` records URLs, copy, dimensions and visible native bounds. Matching `r18-*.png` and `runtime-r18.json` document the old branch.
- `r18-r32-r22.jpg` — full old/new/reference plates for each gift; `emblem-closeup.jpg` — the corresponding open doors and nose marks. `recipient-closeup.jpg` shows the worker on the ground. `non-flight-audit.jpg` covers all nine other (non-flight) plates.
- `locality.json` — decoded pixel counts and change bounds. `media.txt` — schema/targeted checksum verification.

Local gates: `bun run typecheck` passed; `bunx vitest run --maxWorkers=2` passed 433/433 in 76 files; the optimized-image and manifest tooling tests passed 26/26. All seven `tests/lastmile*.spec.ts` files passed on the existing 4173 config, 144/144 across the configured projects. Logs are under `.tmp-work/s5-arseniy-flight/{typecheck,vitest,tooling,playwright}.log`. `bun run clean:stale` passed with `.tmp-work` bound to this task's scratch in a private mount namespace so cleanup could not enter the protected release tree or other lanes' work.

Following r31's manifest convention, `.tmp-work/s5-arseniy-flight/scene5-lastmile-r32.tar.gz` has two regular, root-relative file members and matches `media-artifacts.json`: **5,699,934 bytes**, SHA-256 `177d7a35dd1623116488ec36ee50365c92ed72981e0cb235457740c1b2c667be`. This is a **planned, unpublished archive**. No network hydration, upload or release action. To recreate the exact archive from the unchanged output WebPs:

```sh
tar --format=ustar --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=644 \
  -czf .tmp-work/s5-arseniy-flight/scene5-lastmile-r32.tar.gz \
  public/scene-art/lastmile-family-v1/revision-32/flight-{boat,parcel}-arseniy-tall.webp
```
