import { expect, test } from '@playwright/test';

import { lastmileChoiceArtwork as bounds } from '../src/scenes/lastmile/expandedArtwork';
// Published R5 geometry and rendered hit areas. Paint composition is reviewed visually,
// not inferred from the obsolete R4 Blender object projections.

for (const [width, height] of [[320, 568], [320, 960], [360, 640], [360, 800], [375, 667], [384, 854], [390, 844], [393, 873], [412, 915], [414, 896], [428, 926], [430, 932], [440, 956], [600, 960], [1024, 1366], [667, 375], [844, 390], [1180, 820], [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080]]) {
  test(`lastmile artwork and hit areas fit ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/scenes.html?scene=lastmile&parcel=boat&recipient=khor');
    const portraitPhone = width <= 440 && height > width;
    const stage = page.locator('[data-world-scene="lastmile"]');
    await expect(stage).toHaveAttribute('data-artwork-ready', 'true');
    // Check both frames: the sheet can have a different height while reading.
    const checkPhoneQuay = async () => {
      const plane = (await stage.locator('[data-world-plane]').boundingBox())!;
      const frame = (await stage.boundingBox())!;
      const scale = plane.width / bounds.width;
      for (const box of [bounds.landmarks.crane, bounds.motion.rotor]) {
        expect(plane.x + box.x * scale - frame.x).toBeGreaterThan(5);
        expect(frame.x + frame.width - plane.x - (box.x + box.w) * scale).toBeGreaterThan(5);
        expect(plane.y + box.y * scale).toBeGreaterThanOrEqual(frame.y);
        expect(plane.y + (box.y + box.h) * scale).toBeLessThanOrEqual(frame.y + frame.height);
      }
      for (const vehicle of await stage.locator('[data-lastmile-zone]').all()) {
        const box = (await vehicle.boundingBox())!;
        expect(box.x - frame.x).toBeGreaterThan(5);
        expect(box.x + box.width).toBeLessThan(frame.x + frame.width - 5);
        expect(box.y).toBeGreaterThanOrEqual(frame.y);
        expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
      }
    };
    if (portraitPhone) await checkPhoneQuay();
    const next = page.getByRole('button', { name: /^(Далее|К выбору)$/ });
    for (let i = 0; i < 10 && await next.isVisible(); i++) await next.click();
    if (portraitPhone) await checkPhoneQuay();
    await stage.locator('img').evaluateAll(images => Promise.all(images.map(image => (image as HTMLImageElement).decode())));
    const view = await stage.evaluate(el => {
      const s = el.getBoundingClientRect();
      const p = el.querySelector('[data-world-plane]')!.getBoundingClientRect();
      const hint = document.querySelector('[data-carrier-tap-hint]')!.getBoundingClientRect();
      return { width: s.width, height: s.height, left: p.left-s.left, top: p.top-s.top, planeWidth: p.width, planeHeight: p.height, hintBottom: hint.bottom-s.top };
    });
    // One wide drawing on every screen (owner 22.11).
    await expect(stage.locator('img').first()).toHaveAttribute('src', /revision-34\/choice-wide\.webp$/);
    // The art always covers the whole stage: no bands at any layout.
    expect(view.left).toBeLessThanOrEqual(0.5);
    expect(view.top).toBeLessThanOrEqual(0.5);
    expect(view.left + view.planeWidth).toBeGreaterThanOrEqual(view.width - 0.5);
    expect(view.top + view.planeHeight).toBeGreaterThanOrEqual(view.height - 0.5);
    // The existing breathing ring reaches 1.15x. Check its entire animation envelope,
    // not a lucky screenshot frame. Vehicle names must not cover the drawing.
    await expect(stage.locator('[data-lastmile-label]')).toHaveCount(0);
    const annotations = await stage.evaluate(el => [...el.querySelectorAll('[data-lastmile-ripple]')].map(circle => {
      const id = circle.getAttribute('data-lastmile-ripple')!;
      return { id, cx: Number(circle.getAttribute('cx')), cy: Number(circle.getAttribute('cy')), radius: Number(circle.getAttribute('r')) * 1.15 };
    }));
    expect(annotations).toHaveLength(4);
    for (let i = 0; i < annotations.length; i++) for (let j = i + 1; j < annotations.length; j++) {
      const a = annotations[i], b = annotations[j];
      expect(Math.hypot(a.cx - b.cx, a.cy - b.cy), `${a.id}/${b.id} breathing rings overlap`).toBeGreaterThan(a.radius + b.radius);
    }
    if (portraitPhone) {
      const buttons = await stage.locator('button[data-hotspot]').evaluateAll(nodes => nodes.map(node => {
        const box = node.getBoundingClientRect();
        // Hit-test the actual corners, not just the bounding rect of a clipped or rounded target.
        const corners = [box.left+.25, box.right-.25].every(x => [box.top+.25, box.bottom-.25].every(y => document.elementFromPoint(x,y)?.closest('button') === node));
        return { id: node.getAttribute('data-hotspot'), left: box.left, right: box.right, width: box.width, height: box.height, corners };
      }));
      for (const [i, button] of buttons.entries()) {
        expect(button.width).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeGreaterThanOrEqual(44);
        expect(button.corners).toBe(true);
        if (i) expect(button.left).toBeGreaterThan(buttons[i-1].right);
        const silhouette = (await stage.locator(`[data-lastmile-zone="${button.id}"]`).boundingBox())!;
        if (i) expect(silhouette.x).toBeGreaterThan(buttons[i-1].right);
        if (i+1 < buttons.length) expect(silhouette.x + silhouette.width).toBeLessThan(buttons[i+1].left);
      }
    }
    const drawing = bounds;
    const zones = await stage.evaluate(el => {
      const stage = el.getBoundingClientRect();
      return [...el.querySelectorAll('[data-lastmile-zone]')].map(path => {
        const box = path.getBoundingClientRect();
        return { left: box.left - stage.left, top: box.top - stage.top, right: box.right - stage.left, bottom: box.bottom - stage.top };
      });
    });
    expect(zones).toHaveLength(4);
    // One wide drawing that always covers: a stage narrower than the quay row itself (1024x1366 beside the side panel)
    // trims both row ends evenly; every vehicle then still keeps its centre, and its hotspot, on screen.
    const row = Math.max(...zones.map(b => b.right)) - Math.min(...zones.map(b => b.left));
    for (const box of zones) {
      if (portraitPhone || row <= view.width) {
        expect(box.left).toBeGreaterThanOrEqual(-1);
        expect(box.right).toBeLessThanOrEqual(view.width + 1);
      } else {
        expect((box.left + box.right) / 2).toBeGreaterThan(0);
        expect((box.left + box.right) / 2).toBeLessThan(view.width);
      }
      expect(box.top).toBeGreaterThanOrEqual(view.hintBottom);
      expect(box.bottom).toBeLessThanOrEqual(view.height + 1);
    }
    for (const id of ['helicopter', 'pipe-carrier', 'rover', 'robot']) {
      await expect(stage.locator(`[data-hotspot="${id}"]`)).toBeInViewport({ ratio: 1 });
      expect(await stage.evaluate((el, { id, width, height }) => {
        const marker = el.querySelector<HTMLElement>(`[data-hotspot="${id}"]`)!;
        const path = el.querySelector<SVGGeometryElement>(`[data-lastmile-zone="${id}"]`)!;
        return path.isPointInFill(new DOMPoint(parseFloat(marker.style.left)*width/100, parseFloat(marker.style.top)*height/100));
      }, { id, width: drawing.width, height: drawing.height })).toBe(true);
    }
  });
}
