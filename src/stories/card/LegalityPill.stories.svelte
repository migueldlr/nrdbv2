<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LegalityPill from '$lib/components/card/LegalityPill.svelte';
	import { DECK_FORMATS } from '$lib/model/deck_formats';
	import type { LegalityStatus } from '$lib/model/legality';

	const formats = DECK_FORMATS.filter((format) => format !== 'all');

	const statuses: LegalityStatus[] = [
		{ kind: 'legal' },
		{ kind: 'banned' },
		{ kind: 'restricted' },
		{ kind: 'points', value: 2 },
		{ kind: 'universal_faction_cost', value: 1 },
		{ kind: 'rotated' },
		{ kind: 'never_in_pool' }
	];

	const { Story } = defineMeta({
		title: 'Components/Card/LegalityPill',
		tags: ['autodocs']
	});
</script>

<Story name="Statuses">
	{#snippet template()}
		<div class="statuses" style:grid-template-columns="repeat({formats.length}, max-content)">
			{#each statuses as status (status.kind)}
				{#each formats as format (format)}
					<LegalityPill {format} {status} />
				{/each}
			{/each}
		</div>
	{/snippet}
</Story>

<style>
	.statuses {
		display: grid;
		justify-items: start;
		gap: var(--space-2);
	}
</style>
