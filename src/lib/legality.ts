import { m } from './paraglide/messages.js';
import type { Card, CardRestrictions } from './types';

export const LEGALITY_FORMATS = ['startup', 'standard', 'eternal'] as const;
export type LegalityFormat = (typeof LEGALITY_FORMATS)[number];

export interface LegalitySnapshot {
	format_id: string;
	card_pool_id: string;
	date_start: string;
	restriction_id: string | null;
}

export type Verdict =
	| { kind: 'banned' }
	| { kind: 'restricted' }
	| { kind: 'global_penalty' }
	| { kind: 'points'; value: number }
	| { kind: 'universal_faction_cost'; value: number };

export type LegalityStatus = { kind: 'legal' } | { kind: 'not_in_pool' } | Verdict;

export type LegalityColor = 'green' | 'red' | 'amber' | 'gray';

export interface LegalityInFormat {
	format: LegalityFormat;
	status: LegalityStatus;
	ever_in_pool: boolean;
	rotated_out_of_standard: boolean;
}

function status_for(restrictions: CardRestrictions, restriction_id: string | null): LegalityStatus {
	if (!restriction_id) return { kind: 'legal' };
	if (restrictions.banned.includes(restriction_id)) return { kind: 'banned' };
	if (restrictions.restricted.includes(restriction_id)) return { kind: 'restricted' };
	if (restrictions.global_penalty.includes(restriction_id)) return { kind: 'global_penalty' };
	const points = restrictions.points[restriction_id];
	if (points != null) return { kind: 'points', value: points };
	const influence = restrictions.universal_faction_cost[restriction_id];
	if (influence != null) return { kind: 'universal_faction_cost', value: influence };
	return { kind: 'legal' };
}

export function status_color(status: LegalityStatus): LegalityColor {
	if (status.kind === 'legal') return 'green';
	if (status.kind === 'not_in_pool') return 'gray';
	return status.kind === 'banned' ? 'red' : 'amber';
}

export function build_legality(
	card: Pick<Card['attributes'], 'card_pool_ids' | 'restrictions'>,
	release_dates: string[],
	snapshots: LegalitySnapshot[],
	today: string
): LegalityInFormat[] {
	const pools = new Set(card.card_pool_ids);
	const release = [...release_dates].sort()[0] ?? today;
	if (release > today) return [];

	const legality = LEGALITY_FORMATS.flatMap((format): LegalityInFormat[] => {
		const ordered = snapshots
			.filter((s) => s.format_id === format && s.date_start <= today)
			.sort((a, b) => a.date_start.localeCompare(b.date_start));
		if (ordered.length === 0) return [];

		const latest = ordered.at(-1)!;
		return [
			{
				format,
				status: pools.has(latest.card_pool_id)
					? status_for(card.restrictions, latest.restriction_id)
					: { kind: 'not_in_pool' },
				ever_in_pool: ordered.some((s) => pools.has(s.card_pool_id)),
				rotated_out_of_standard: false
			}
		];
	});

	const standard = legality.find((f) => f.format === 'standard');
	const rotated = !!standard?.ever_in_pool && standard.status.kind === 'not_in_pool';
	for (const f of legality) {
		f.rotated_out_of_standard = rotated;
	}
	return legality;
}

export function verdict_label(verdict: Verdict): string {
	switch (verdict.kind) {
		case 'banned':
			return m.banned();
		case 'restricted':
			return m.restricted();
		case 'global_penalty':
			return m.penalty();
		case 'points':
			return m.points_short({ count: verdict.value });
		case 'universal_faction_cost':
			return m.universal_influence_short({ count: verdict.value });
	}
}

export function status_label(legality: LegalityInFormat): string {
	const { status, ever_in_pool, rotated_out_of_standard } = legality;
	if (status.kind === 'legal') return m.legal();
	if (status.kind === 'not_in_pool') {
		return ever_in_pool || rotated_out_of_standard ? m.rotated() : m.not_legal();
	}
	return verdict_label(status);
}
