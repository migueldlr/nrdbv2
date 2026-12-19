import { m } from './paraglide/messages.js';
import type { DeckFormat } from './deck_formats';

export type LegalityStatus =
	| { kind: 'legal' }
	| { kind: 'not_in_pool' }
	| { kind: 'banned' }
	| { kind: 'restricted' }
	| { kind: 'points'; value: number }
	| { kind: 'universal_faction_cost'; value: number };

export type LegalityColor = 'green' | 'red' | 'amber' | 'gray';

export interface LegalityInFormat {
	format: DeckFormat;
	status: LegalityStatus;
	ever_in_pool: boolean;
	rotated: boolean;
}

export function status_color(status: LegalityStatus): LegalityColor {
	switch (status.kind) {
		case 'legal':
			return 'green';
		case 'not_in_pool':
			return 'gray';
		case 'banned':
			return 'red';
		default:
			return 'amber';
	}
}

export function legality_label({ status, rotated }: LegalityInFormat): string {
	switch (status.kind) {
		case 'legal':
			return m.legal();
		case 'not_in_pool':
			return rotated ? m.rotated() : m.never_in_pool();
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
