<script lang="ts">
	import { tick } from 'svelte';
	import { format_date } from '$lib/utils';
	import Comment from '$lib/components/Comment.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import type { Review } from '$lib/types';
	import { localizeHref } from '$lib/paraglide/runtime';

	interface Props {
		review: Review;
		collapsible?: boolean;
	}

	let { review, collapsible = false }: Props = $props();

	const COLLAPSE_LENGTH = 800;
	const OPEN_REPLY_LIMIT = 2;

	const id = $props.id();
	let article: HTMLElement | undefined = $state();
	let expanded = $state(false);
	let replies_expanded = $state(false);
	const long = $derived(collapsible && review.attributes.body.length > COLLAPSE_LENGTH);
	const comments = $derived(review.attributes.comments);
	const long_thread = $derived(collapsible && comments.length > OPEN_REPLY_LIMIT);
	const latest = $derived(comments.at(-1));

	const keep_in_view = async () => {
		if (!article) return;
		await tick();
		article.scrollIntoView({ block: 'nearest' });
	};

	const toggle_body = () => {
		expanded = !expanded;
		if (!expanded) keep_in_view();
	};

	const toggle_replies = () => {
		replies_expanded = !replies_expanded;
		if (!replies_expanded) keep_in_view();
	};
</script>

<article data-id="review" class="review" bind:this={article}>
	<header class="review__meta">
		<a class="review__author" href={localizeHref(`/profile/${review.attributes.username}`)}>
			{review.attributes.username}
		</a>
		<span class="review__date">
			·
			<time datetime={review.attributes.created_at}>
				{format_date(review.attributes.created_at)}
			</time>
		</span>
	</header>

	<p id="{id}-body" class="review__body" class:review__body--collapsed={long && !expanded}>
		{review.attributes.body}
	</p>

	<div class="review__actions">
		<button
			type="button"
			class="review__action"
			aria-pressed="false"
			aria-label="Like ({review.attributes.votes})"
		>
			<Icon name="heart" size="sm" label="" />
			{review.attributes.votes}
		</button>
		<button type="button" class="review__action">Reply</button>
		{#if long}
			<button
				type="button"
				class="review__toggle"
				aria-expanded={expanded}
				aria-controls="{id}-body"
				onclick={toggle_body}
			>
				{expanded ? 'Show less' : 'Read full review'}
			</button>
		{/if}
		{#if long_thread}
			<button
				type="button"
				class="review__action review__replies-toggle"
				aria-expanded={replies_expanded}
				aria-controls={replies_expanded ? `${id}-comments` : undefined}
				onclick={toggle_replies}
			>
				<Icon name="chevron_right" size="xs" label="" />
				<span>
					<strong>{comments.length} replies</strong>
					{#if !replies_expanded && latest}
						· latest by {latest.user},
						<time datetime={latest.created_at}>{format_date(latest.created_at)}</time>
					{/if}
				</span>
			</button>
		{/if}
	</div>

	{#if comments.length > 0 && (!long_thread || replies_expanded)}
		<ul id="{id}-comments" class="review__comments">
			{#each comments as comment, index (index)}
				<Comment {comment} />
			{/each}
		</ul>
	{/if}
</article>

<style>
	.review {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
		padding-block: 1.25rem;
		border-top: 1px solid var(--border);
		overflow-wrap: anywhere;
	}

	.review:first-child {
		padding-top: 0;
		border-top: none;
	}

	.review__meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-2);
		font-size: var(--font-size-sm);
	}

	.review__author {
		font-weight: var(--font-weight-bold);
		color: var(--text);
		text-decoration: none;
	}

	.review__author:hover {
		text-decoration: underline;
	}

	.review__date {
		color: var(--text-muted);
	}

	.review__body {
		margin: 0;
		line-height: var(--leading-body);
	}

	.review__body--collapsed {
		max-height: 12rem;
		overflow: hidden;
		mask-image: linear-gradient(to bottom, black 70%, transparent);
	}

	.review__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-4);
	}

	.review__action {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) 0;
		border: none;
		background: none;
		color: var(--text-muted);
		font: inherit;
		font-size: var(--font-size-sm);
		font-variant-numeric: tabular-nums;
		text-align: start;
		cursor: pointer;
	}

	.review__action:hover {
		color: var(--text);
	}

	.review__toggle {
		padding: var(--space-1) 0;
		border: none;
		background: none;
		color: var(--text);
		font: inherit;
		font-size: var(--font-size-sm);
		text-decoration: underline;
		cursor: pointer;
	}

	.review__replies-toggle {
		align-items: baseline;
		gap: var(--space-2);
	}

	.review__replies-toggle strong {
		color: var(--text);
	}

	.review__replies-toggle :global(.icon) {
		flex: none;
		transition: transform var(--transition);
	}

	.review__replies-toggle[aria-expanded='true'] :global(.icon) {
		transform: rotate(90deg);
	}

	.review__comments {
		display: grid;
		gap: var(--space-3);
		margin: var(--space-2) 0 0;
		padding: 0 0 0 1rem;
		border-left: 2px solid var(--border);
		list-style: none;
	}

	@media (max-width: 640px) {
		.review__replies-toggle {
			flex-basis: 100%;
		}
	}
</style>
