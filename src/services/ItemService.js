import { http } from '../api/http.js';
import { RequestCache } from '../api/cache.js';

export const PAGE_SIZE = 9;

export class ItemService {
	constructor(client = http, cache = new RequestCache()) {
		this.client = client;
		this.cache = cache;
	}

	async getCached(path, params, signal, transform) {
		const key = `${path}?${new URLSearchParams(params)}`;
		const cached = this.cache.get(key);
		if (cached !== undefined) return cached;

		const version = this.cache.version;
		const response = await this.client.get(path, { params, signal });
		const result = transform(response);

		if (version === this.cache.version && !signal?.aborted) {
			this.cache.set(key, result);
		}

		return result;
	}

	getCategories(signal) {
		return this.getCached('/categories', {}, signal, response => response.data);
	}

	getList(state, signal) {
		const [field, order] = state.sort.split(':');
		const params = {
			_page: state.page,
			_limit: PAGE_SIZE,
			_sort: `${field},id`,
			_order: `${order},asc`,
		};

		if (state.q) params.q = state.q;
		if (state.category) params.categoryId = state.category;

		return this.getCached('/tools', params, signal, response => {
			const count = response.headers['x-total-count'];
			const total = Number(count);
			if (count == null || !Number.isSafeInteger(total) || total < 0) {
				const error = new Error('The API did not return a valid total count.');
				error.code = 'INVALID_TOTAL';
				throw error;
			}

			return { items: response.data, total };
		});
	}

	getById(id, signal) {
		return this.getCached(
			`/tools/${id}`,
			{ _expand: 'category', _embed: 'snippets' },
			signal,
			response => response.data,
		);
	}

	async setLikes(id, likes) {
		const { data } = await this.client.patch(`/tools/${id}`, { likes });
		this.cache.clear();
		return data;
	}

	async createSuggestion(values) {
		const { data } = await this.client.post('/suggestions', {
			...values,
			createdAt: new Date().toISOString(),
		});
		this.cache.clear();
		return data;
	}
}