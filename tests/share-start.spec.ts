import { expect, test } from '@playwright/test';

// Grisha 08.12: «Пройти игру самому» from a shared certificate must open the cover, not the saved hero choice.
test('?start opens the cover for a returning player and cleans the address', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    const scope = 'quest-share-start';
    localStorage.setItem('energy-quest-save-v1', JSON.stringify({ version: 1, scope, state: { step: 'profile' } }));
    localStorage.setItem(`${scope}:intro-seen`, 'true');
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Кто ты?' })).toBeVisible();
  await page.goto('/?start');
  await expect(page.getByText('Привезите подарок на Крайний Север и узнайте, какой вы логист!')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
});
