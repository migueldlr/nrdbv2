import { test, expect } from './helpers/fixtures';
import { waitForSearchDatabase } from './helpers/navigation';

test.describe('Search page', () => {
	test('typing a new query updates results, count, and URL', async ({ page }) => {
		await page.goto('/search?q=sure%20gamble');
		await waitForSearchDatabase(page);

		const results = page.locator('[data-id="search-results"]');
		await expect(results.getByRole('img', { name: 'Sure Gamble' })).toBeVisible();
		await expect(page.locator('[data-id="result-count"]')).toHaveText('1 card');

		const input = page.locator('main [role="search"] input');
		await input.fill('t:event');

		await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('t:event');
		await expect(results.locator('img.card').nth(1)).toBeVisible();
		await expect(page.locator('[data-id="result-count"]')).toHaveText(/^\d+ Cards$/);

		await input.fill('zzzzznomatchquery12345');
		await expect(page.locator('[data-id="search-empty"]')).toBeVisible();
		await expect(page.locator('[data-id="result-count"]')).toHaveText('0 Cards');
	});

	test('switching to table view renders a table and updates URL', async ({ page }) => {
		await page.goto('/search?q=sure%20gamble');
		await waitForSearchDatabase(page);

		const results = page.locator('[data-id="search-results"]');
		await expect(results.getByRole('img', { name: 'Sure Gamble' })).toBeVisible();

		await page.getByRole('radio', { name: 'Table' }).click();

		await expect(results.locator('table')).toBeVisible();
		await expect(results.getByRole('link', { name: 'Sure Gamble' })).toBeVisible();
		await expect.poll(() => new URL(page.url()).searchParams.get('view')).toBe('table');
	});
});
