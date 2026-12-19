import { m } from '$lib/paraglide/messages.js';

export type LegalityStatus =
	| { kind: 'legal' }
	| { kind: 'rotated' }
	| { kind: 'never_in_pool' }
	| { kind: 'banned' }
	| { kind: 'restricted' }
	| { kind: 'points'; value: number }
	| { kind: 'universal_faction_cost'; value: number };

export function status_color(status: LegalityStatus) {
	switch (status.kind) {
		case 'legal':
			return 'green';
		case 'rotated':
		case 'never_in_pool':
			return 'gray';
		case 'banned':
			return 'red';
		default:
			return 'amber';
	}
}

export function status_label(status: LegalityStatus): string {
	switch (status.kind) {
		case 'legal':
			return m.legal();
		case 'rotated':
			return m.rotated();
		case 'never_in_pool':
			return m.never_in_pool();
		case 'banned':
			return m.banned();
		case 'restricted':
			return m.restricted();
		case 'points':
			return m.points_short({ count: status.value });
		case 'universal_faction_cost':
			return m.universal_influence_short({ count: status.value });
	}
}
