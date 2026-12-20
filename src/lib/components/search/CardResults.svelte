<script lang="ts">
	import { localizeHref } from '$lib/paraglide/runtime';
	import type { Card } from '$lib/types';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import Ghost from '$lib/components/ui/Ghost.svelte';
	import { openCardModal } from '$lib/store';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		cards: Card[];
		loading: boolean;
		error: string | null;
		view: 'grid' | 'table';
	}

	let { cards, loading, error, view }: Props = $props();

	const open_grid_card = (
		event: MouseEvent & { currentTarget: HTMLAnchorElement },
		card: Card
	) => {
		if (
			event.defaultPrevented ||
			event.button !== 0 ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}

		event.preventDefault();
		openCardModal(card, { returnFocusTo: event.currentTarget });
	};
</script>

{#if loading}
	<p class="sr-only" aria-live="polite">{m.searching()}</p>
	<div class="card-grid" aria-hidden="true">
		{#each Array(12) as _, index (index)}
			<Ghost aspect="5/7" card />
		{/each}
	</div>
{:else if error}
	<p class="search-error" data-id="search-error">{error}</p>
{:else if cards.length === 0}
	<p data-id="search-empty">{m.no_cards_found_for_this_search()}</p>
{:else if view === 'table'}
	<Table {cards} />
{:else}
	<div class="card-grid">
		{#each cards as card (card.id)}
			<CardImage
				{card}
				loading="lazy"
				hasTransition={true}
				href={localizeHref(`/card/${card.id}`)}
				aria-haspopup="dialog"
				onclick={(event) => open_grid_card(event, card)}
			/>
		{/each}
	</div>
{/if}

<style>
	.search-error {
		color: var(--jinteki);
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: var(--space-4);
	}
</style>
