<script lang="ts">
	import { formats } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { status_label, status_color, type LegalityInFormat } from '$lib/legality';

	interface Props {
		legality: LegalityInFormat[];
	}

	let { legality }: Props = $props();
</script>

<ul class="legality-summary" aria-label={m.legality()}>
	{#each legality as entry (entry.format)}
		<li
			class="pill"
			class:not-in-pool={entry.status.kind === 'not_in_pool'}
			style:--pill-color="var(--legality-{status_color(entry.status)})"
		>
			<span class="name">{formats[entry.format]}</span>
			<span class="status">{status_label(entry)}</span>
		</li>
	{/each}
</ul>

<style>
	.legality-summary {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.pill {
		display: inline-flex;
		align-items: baseline;
		gap: 0.4rem;
		padding: 0.15rem 0.55rem;
		font: inherit;
		font-size: var(--font-size-sm);
		color: inherit;
		background: color-mix(in srgb, var(--pill-color) 6%, transparent);
		border: 1px solid color-mix(in srgb, var(--pill-color) 45%, transparent);
	}

	.name {
		color: var(--text-muted);
	}

	.status {
		font-weight: var(--font-weight-semibold);
		color: var(--pill-color);
	}

	.not-in-pool .status {
		font-weight: var(--font-weight-normal);
		color: var(--text-muted);
	}
</style>
