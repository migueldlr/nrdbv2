<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LegalityPill from '$lib/components/card/LegalityPill.svelte';
	import type { DeckFormat } from '$lib/deck_formats';
	import type { LegalityInFormat, LegalityStatus } from '$lib/legality';

	const options = [
		'legal',
		'banned',
		'restricted',
		'points',
		'universal_faction_cost',
		'rotated',
		'never_in_pool'
	] as const;

	type Choice = (typeof options)[number];

	const formats = ['core', 'startup', 'standard', 'eternal'] as const;

	interface StoryArgs {
		format: DeckFormat;
		status: Choice;
	}

	function legality_for(format: DeckFormat, choice: Choice): LegalityInFormat {
		const statuses: Record<Choice, LegalityStatus> = {
			legal: { kind: 'legal' },
			banned: { kind: 'banned' },
			restricted: { kind: 'restricted' },
			points: { kind: 'points', value: 2 },
			universal_faction_cost: { kind: 'universal_faction_cost', value: 1 },
			rotated: { kind: 'not_in_pool' },
			never_in_pool: { kind: 'not_in_pool' }
		};
		return {
			format,
			status: statuses[choice],
			ever_in_pool: choice !== 'never_in_pool',
			rotated: choice === 'rotated'
		};
	}

	const { Story } = defineMeta({
		title: 'Components/LegalityPill',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded'
		},
		argTypes: {
			format: { control: { type: 'select' }, options: formats },
			status: { control: { type: 'select' }, options }
		},
		args: {
			format: 'standard',
			status: 'legal'
		},
		render: template
	});
</script>

{#snippet template(args: StoryArgs)}
	<LegalityPill legality={legality_for(args.format, args.status)} />
{/snippet}

<Story name="Default" />

<Story name="Statuses" argTypes={{ status: { control: false } }}>
	{#snippet template(args: StoryArgs)}
		<div class="statuses">
			{#each options as option (option)}
				<LegalityPill legality={legality_for(args.format, option)} />
			{/each}
		</div>
	{/snippet}
</Story>

<style>
	.statuses {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
