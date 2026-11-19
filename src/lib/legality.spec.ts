import { describe, it, expect } from 'vitest';
import type { CardRestrictions } from './types';
import { build_legality, status_label, type LegalitySnapshot } from './legality';

const snapshot = (
	format_id: string,
	card_pool_id: string,
	restriction_id: string | null,
	date_start: string
): LegalitySnapshot => ({
	format_id,
	card_pool_id,
	date_start,
	restriction_id
});

const SNAPSHOTS = [
	snapshot('standard', 'pre_rotation', null, '2012-09-06'),
	snapshot('standard', 'pre_rotation', 'napd_mwl_1_0', '2016-02-01'),
	snapshot('standard', 'rotation_2017', 'napd_mwl_2_0', '2017-10-01'),
	snapshot('standard', 'rotation_2017', 'napd_mwl_2_2', '2018-09-06'),
	snapshot('standard', 'rotation_2018', 'standard_mwl_3_0', '2018-12-21'),
	snapshot('standard', 'rotation_2022', 'standard_ban_list_22_08', '2022-08-05'),
	snapshot('standard', 'rotation_2022', 'standard_ban_list_30_01', '2030-01-01'),
	snapshot('eternal', 'eternal', null, '2017-10-01'),
	snapshot('eternal', 'eternal', 'eternal_points_list_21_11', '2021-11-12'),
	snapshot('eternal', 'eternal', 'eternal_points_list_22_09', '2022-09-26'),
	snapshot('startup', 'startup_ashes', null, '2019-03-18'),
	snapshot('startup', 'startup_borealis', 'startup_ban_list_24_01', '2024-01-19'),
	snapshot('ram', 'ram_0', null, '2021-12-07')
];

const restrictions = (overrides: Partial<CardRestrictions> = {}): CardRestrictions => ({
	banned: [],
	restricted: [],
	global_penalty: [],
	points: {},
	universal_faction_cost: {},
	...overrides
});

const MUSEUM = {
	card_pool_ids: ['pre_rotation', 'rotation_2017', 'rotation_2018', 'eternal', 'ram_0'],
	restrictions: restrictions({
		restricted: ['napd_mwl_2_0'],
		banned: ['napd_mwl_2_2', 'standard_mwl_3_0'],
		points: { eternal_points_list_21_11: 1, eternal_points_list_22_09: 2 }
	})
};

const TODAY = '2026-11-19';

describe('build_legality', () => {
	const [startup, standard, eternal] = build_legality(MUSEUM, ['2016-01-29'], SNAPSHOTS, TODAY);

	it('labels the current status', () => {
		expect(status_label(standard)).toBe('Rotated');
		expect(status_label(eternal)).toBe('2 pts');
		expect(status_label(startup)).toBe('Rotated');
		expect(startup.rotated_out_of_standard).toBe(true);
		expect(standard.rotated_out_of_standard).toBe(true);
	});

	it('labels cards that were never in any pool as not legal', () => {
		const card = { card_pool_ids: [], restrictions: restrictions() };
		const [unreleased] = build_legality(card, ['2024-01-01'], SNAPSHOTS, TODAY);
		expect(unreleased.rotated_out_of_standard).toBe(false);
		expect(status_label(unreleased)).toBe('Not legal');
	});

	it('ignores snapshots that have not started', () => {
		const banned_later = {
			card_pool_ids: ['rotation_2022'],
			restrictions: restrictions({ banned: ['standard_ban_list_30_01'] })
		};
		const [, before] = build_legality(banned_later, ['2022-09-01'], SNAPSHOTS, TODAY);
		expect(before.status).toEqual({ kind: 'legal' });
		const [, on_the_day] = build_legality(
			banned_later,
			['2022-09-01'],
			SNAPSHOTS,
			'2030-01-01'
		);
		expect(on_the_day.status).toEqual({ kind: 'banned' });
	});

	it('returns nothing for a card that is not out yet', () => {
		const upcoming = { card_pool_ids: ['eternal'], restrictions: restrictions() };
		expect(build_legality(upcoming, ['2027-01-01'], SNAPSHOTS, TODAY)).toEqual([]);
	});
});
