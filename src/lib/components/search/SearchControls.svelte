<script lang="ts">
	import type { Snippet } from 'svelte';
	import GhostText from '$lib/components/ui/GhostText.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import { SEARCH_MODE_OPTIONS } from '$lib/constants';
	import type { DeckFormat } from '$lib/model/deck_formats';
	import { format_toggle_options } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages.js';
	import type { SearchMode } from '$lib/search';

	interface Props {
		value: string;
		inputElement?: HTMLInputElement | null;
		mode: SearchMode;
		format: DeckFormat;
		count?: Snippet;
	}

	let {
		value = $bindable(''),
		inputElement = $bindable(null),
		mode = $bindable(),
		format = $bindable(),
		count
	}: Props = $props();
</script>

<div class="search-form" role="search">
	<GhostText bind:value bind:inputElement />
</div>

<div class="search-options">
	<div class="search-toggles">
		<ToggleGroup
			options={SEARCH_MODE_OPTIONS}
			label={m.search_mode()}
			size="sm"
			selected={mode}
			onselect={(next) => (mode = next)}
		/>
		<ToggleGroup
			options={format_toggle_options}
			label={m.format()}
			size="sm"
			selected={format}
			onselect={(next) => (format = next)}
		/>
	</div>
	<p class="result-count" data-id="result-count" role="status">
		{@render count?.()}
	</p>
</div>

<style>
	.search-form {
		margin-block: 1.5rem 0;
	}

	.search-options {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		margin-block: 1rem 0;
	}

	.search-toggles {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
	}

	.result-count {
		margin: unset;
	}
</style>
