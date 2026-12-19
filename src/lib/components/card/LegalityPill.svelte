<script lang="ts">
	import BanIcon from '@lucide/svelte/icons/ban';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { formats } from '$lib/i18n';
	import type { DeckFormat } from '$lib/model/deck_formats';
	import { status_color, status_label, type LegalityStatus } from '$lib/model/legality';

	interface Props {
		format: DeckFormat;
		status: LegalityStatus;
	}

	let { format, status }: Props = $props();

	const has_icon = $derived(
		['legal', 'banned', 'rotated', 'never_in_pool'].includes(status.kind)
	);
</script>

<span class="pill" style:color="var(--legality-{status_color(status)})">
	<span class="name">{formats[format]}</span>
	{#if status.kind === 'legal'}
		<CheckIcon size={14} />
	{:else if status.kind === 'banned'}
		<BanIcon size={14} />
	{:else if status.kind === 'rotated'}
		<Icon name="rotation" size="xs" label="" />
	{:else if status.kind === 'never_in_pool'}
		<MinusIcon size={14} />
	{/if}
	<span class:sr-only={has_icon}>{status_label(status)}</span>
</span>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0 var(--space-2);
		font-size: var(--font-size-sm);
		border: 1px solid var(--border);
	}

	.name {
		color: var(--text);
	}
</style>
