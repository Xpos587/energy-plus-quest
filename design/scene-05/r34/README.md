# Last mile · r34 — shift the quay, not the scale

**24 November 2026; no paid requests ($0).** [export.py](export.py) lifts the crane from the r33 choice plate against the clean r30 pier and moves it 351 native pixels right, beside the barge cabin. The quay, its vehicles, helipad, windsock, gift, face, bollards, moorings, barge and foreground water then move **96 px left**, without resizing. The approach bends back to the existing tracks; a texture-matched cut in adjacent shore and water fills the right strip. The dry-land destination helipad and far bank are unchanged. Output: `public/scene-art/lastmile-family-v1/revision-34/choice-wide.webp`, 2400×1800, WebP q94/method 6, 1,501,308 bytes. R33 flights and r31 motion sprite files were not re-encoded.

The same exporter registers the r31 wide sprites, four vehicle contours, hotspots and foreground landmarks. The moved crane bounds are `(1564,1319,132,202)`. The full row including crane spans 1,292 native px. The 412×915 briefing admits only 1,148 without zoom; a trial placing the crane at x1515 before translation intersected the robot's peak ring. On narrower native crops the camera prioritizes the four vehicles over the decorative crane. The buttons are 44×44 CSS px, square and invisible; only their touch margins spread when necessary, not the art, rings or glow.

## Measured choice screens

CSS px. The square is the smallest of the four largest inscribed selectable squares sampled with `elementFromPoint` at one-pixel centres. The button gap is the minimum geometric edge-to-edge clearance between HTML targets. Scale is r34/r33 measured in the same viewport; each vehicle's ring diameter also measured 1.000× at all four sizes.

| Viewport | Scale | Smallest sampled square | Min button gap | Crane clearance to right of **stage** |
|---|---:|---:|---:|---:|
| 1440×900 | 1.000× | 44 | 63.28 | 252.31 |
| 1280×720 | 1.000× | 44 | 42.23 | 262.83 |
| 390×844 | 1.000× | 45 | 23.48 | 6.27 |
| 320×568 | 1.000× | 45 | 1.98 | 75.03 |

At 320 the nearest sampled hit pixels of adjacent choices can be immediate neighbours; the painted contours and the neighbouring buttons do not overlap. Both desktop views retain the left end of the quay. In `.tmp-work/s5-layout-2311/shift/`: `before-after.jpg`, `final-{1440x900,1280x720,390x844,320x568}.png`, `measurements.json`, `transitions.jpg`, and `transitions.json`. At 390×844 an actual tap at each ring centre lit its own contour; all four confirmations displayed the expected result plate. The robot's longer preview copy changes the available stage height, not the cover-scale policy.

## Local media handoff

From the checkout root, with Pillow, NumPy and OpenCV installed:

```sh
$HOME/.local/share/comfyui/venv/bin/python design/scene-05/r34/export.py
tar --format=ustar --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=644 \
  -czf .tmp-work/s5-layout-2311/shift/scene5-lastmile-r34.tar.gz \
  public/scene-art/lastmile-family-v1/revision-34/choice-wide.webp
```

**Planned, unpublished archive**: 1,501,255 bytes, SHA-256 `544b87e8c3f635514d9b3ccea7f24200996762e08964ec115e330e5745b0a6ef`. Single regular member SHA-256 `8e283fe9de2125418d89f7a91de0fade9ad22a39810a88c1fc85ab08093d96ee`. Member, archive, and all five r33 files verified locally against `media-artifacts.json`. No upload or deployment.
