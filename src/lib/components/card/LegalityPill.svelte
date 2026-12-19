<script lang="ts">
	import BanIcon from '@lucide/svelte/icons/ban';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import Icon from '$lib/components/Icon.svelte';
	import { formats } from '$lib/i18n';
	import { legality_label, status_color, type LegalityInFormat } from '$lib/legality';

	interface Props {
		legality: LegalityInFormat;
	}

	let { legality }: Props = $props();

	function has_icon(status: LegalityInFormat['status']): boolean {
		return status.kind === 'legal' || status.kind === 'banned' || status.kind === 'not_in_pool';
	}
</script>

<span class="pill" style:--pill-color="var(--legality-{status_color(legality.status)})">
	<span class="name">{formats[legality.format]}</span>
	{#if legality.status.kind === 'legal'}
		<CheckIcon size={14} />
	{:else if legality.status.kind === 'banned'}
		<BanIcon size={14} />
	{:else if legality.rotated}
		<Icon name="rotation" size="xs" label="" />
	{:else if legality.status.kind === 'not_in_pool'}
		<MinusIcon size={14} />
	{/if}
	<span class:sr-only={has_icon(legality.status)}>{legality_label(legality)}</span>
</span>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0 var(--space-2);
		font-size: var(--font-size-sm);
		color: var(--pill-color);
		border: 1px solid var(--border);
	}

	.name {
		color: var(--text);
	}
</style>
