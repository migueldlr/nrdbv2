import { fromStore } from 'svelte/store';
import { db_ready } from '$lib/store';
import { searchCards, type SearchCardsOptions } from '$lib/search';
import type { Card } from '$lib/types';

const ERROR_DELAY_MS = 300;

export class CardSearch {
	cards = $state<Card[]>([]);
	error = $state<string | null>(null);
	loading = $state(true);

	#request_id = 0;

	constructor(getInput: () => string, getOptions: () => SearchCardsOptions) {
		const is_db_ready = fromStore(db_ready);

		$effect(() => {
			if (!is_db_ready.current) {
				return;
			}

			const input = getInput();
			const options = getOptions();
			const request_id = ++this.#request_id;
			let error_timer: ReturnType<typeof setTimeout> | undefined;

			(async () => {
				try {
					const { cards: results, error } = await searchCards(input, options);

					if (request_id !== this.#request_id) {
						return;
					}

					if (error) {
						error_timer = setTimeout(() => {
							this.cards = [];
							this.error = error.message;
						}, ERROR_DELAY_MS);
						return;
					}

					this.cards = results;
					this.error = null;
				} catch (error) {
					if (request_id !== this.#request_id) {
						return;
					}

					console.error('Failed to load search results:', error);
					this.cards = [];
					this.error = error instanceof Error ? error.message : String(error);
				} finally {
					if (request_id === this.#request_id) {
						this.loading = false;
					}
				}
			})();

			return () => clearTimeout(error_timer);
		});
	}
}
