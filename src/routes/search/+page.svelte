<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate, replaceState } from '$app/navigation';
	import {
		search_input,
		search_mode,
		search_format,
		DEFAULT_SEARCH_FORMAT,
		DEFAULT_SEARCH_MODE
	} from '$lib/store';
	import { CardSearch } from '$lib/search/card_search.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import CardResults from '$lib/components/search/CardResults.svelte';
	import SearchControls from '$lib/components/search/SearchControls.svelte';
	import ToggleGroup, { type ToggleOption } from '$lib/components/ui/ToggleGroup.svelte';
	import { isDeckFormat } from '$lib/model/deck_formats';
	import { m } from '$lib/paraglide/messages.js';
	import { readQueryParams, setQueryParams } from '$lib/urls/query_params';

	type View = 'grid' | 'table';
	const VIEW_OPTIONS: ToggleOption<View>[] = [
		{ value: 'grid', label: m.grid() },
		{ value: 'table', label: m.table() }
	];
	const DEFAULT_VIEW = VIEW_OPTIONS[0].value;

	let view = $state<View>(DEFAULT_VIEW);
	let ready = $state(false);

	const input = $derived($search_input.trim());

	let input_element = $state<HTMLInputElement | null>(null);

	const search = new CardSearch(
		() => input,
		() => ({
			mode: $search_mode,
			format: $search_format,
			matchAllWhenBlank: true
		})
	);

	const read_url = (params: URLSearchParams) => {
		const format_param = params.get('format') ?? '';
		$search_input = params.get('q') ?? '';
		if (isDeckFormat(format_param)) {
			$search_format = format_param;
		}
		if (params.has('mode')) {
			$search_mode = params.get('mode') === 'literal' ? 'literal' : 'interpreted';
		}
		view = readQueryParams(params, VIEW_OPTIONS, 'view') ?? DEFAULT_VIEW;
	};

	read_url(page.url.searchParams);
	afterNavigate(async ({ complete }) => {
		await complete;
		read_url(new URL(location.href).searchParams);
		ready = true;
	});

	$effect(() => {
		if (!ready) return;

		const url = new URL(location.href);

		if (input) url.searchParams.set('q', input);
		else url.searchParams.delete('q');

		if ($search_format !== DEFAULT_SEARCH_FORMAT)
			url.searchParams.set('format', $search_format);
		else url.searchParams.delete('format');

		if ($search_mode !== DEFAULT_SEARCH_MODE) url.searchParams.set('mode', $search_mode);
		else url.searchParams.delete('mode');

		setQueryParams(url.searchParams, view, DEFAULT_VIEW, 'view');

		if (url.href !== location.href) {
			replaceState(url, page.state);
		}
	});

	const on_key_down = (event: KeyboardEvent) => {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			input_element?.focus();
		}
	};

	onMount(() => {
		input_element?.focus();
	});
</script>

<Meta title={input ? `${m.search()}: ${input}` : m.search()} />

<svelte:window onkeydown={on_key_down} />

<Header title={m.search()}>
	{#snippet actions()}
		<ToggleGroup
			options={VIEW_OPTIONS}
			label={m.search_results()}
			size="sm"
			selected={view}
			onselect={(next) => (view = next)}
		/>
	{/snippet}

	<SearchControls
		bind:value={$search_input}
		bind:inputElement={input_element}
		bind:mode={$search_mode}
		bind:format={$search_format}
	>
		{#snippet count()}
			{#if !search.loading && !search.error}
				{search.cards.length} {search.cards.length === 1 ? m.card() : m.cards()}
			{/if}
		{/snippet}
	</SearchControls>
</Header>

<Container class="search-results" data-id="search-results">
	<CardResults cards={search.cards} loading={search.loading} error={search.error} {view} />
</Container>
