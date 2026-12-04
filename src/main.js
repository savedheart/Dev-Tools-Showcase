import { setCatalogTranslation, setTranslation } from './i18n/index.js';
import { Paginator } from './components/Paginator.js';
import { HashRouter } from './router/HashRouter.js';
import { ItemService, PAGE_SIZE } from './services/ItemService.js';
import { DetailsView } from './views/DetailsView.js';
import { ListView } from './views/ListView.js';

const DEFAULT_SORT = 'publishedAt:desc';
const service = new ItemService();

const main = document.querySelector('#main');
const listScreen = main.querySelector('[data-list-screen]');
const detailsScreen = main.querySelector('[data-details-screen]');
const searchForm = main.querySelector('[data-search]');
const search = searchForm.elements.namedItem('q');
const category = main.querySelector('#tool-category');
const sort = main.querySelector('#tool-sort');
const list = new ListView(
	main.querySelector('[data-tool-list]'),
	main.querySelector('[data-list-status]'),
);
const details = new DetailsView(detailsScreen, service);
const paginator = new Paginator(main.querySelector('[data-pagination]'), page => {
	router.navigate(listHash({ ...readControls(), page }));
});

let request;
let searchTimer;
let lastList = '#/list';

function readControls() {
	return { q: search.value.trim(), category: category.value, sort: sort.value };
}

function listHash({ q, category, sort, page = 1 }) {
	const params = new URLSearchParams();
	if (q) params.set('q', q);
	if (category) params.set('category', category);
	if (sort !== DEFAULT_SORT) params.set('sort', sort);
	if (page > 1) params.set('page', String(page));

	return params.size ? `#/list?${params}` : '#/list';
}

function stateFromURL(params, categories) {
	const rawCategory = params.get('category');
	const rawSort = params.get('sort');
	const rawPage = Number(params.get('page'));

	return {
		q: (params.get('q') ?? '').trim().slice(0, 100),
		category: categories.some(item => String(item.id) === rawCategory)
			? rawCategory
			: '',
		sort: Array.from(sort.options).some(option => option.value === rawSort)
			? rawSort
			: DEFAULT_SORT,
		page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
	};
}

function renderCategories(categories) {
	const all = new Option('', '');
	setTranslation(all, 'tools.allCategories');
	category.replaceChildren(all);
	for (const item of categories) {
		const option = new Option('', String(item.id));
		setCatalogTranslation(option, `category.${item.id}`, item.name);
		category.add(option);
	}
}

async function showList(params, signal) {
	list.renderLoading();
	paginator.hide();
	search.disabled = category.disabled = sort.disabled = true;

	const categories = await service.getCategories(signal);
	if (signal.aborted) return;

	const state = stateFromURL(params, categories);
	renderCategories(categories);
	search.value = state.q;
	category.value = state.category;
	sort.value = state.sort;
	search.disabled = category.disabled = sort.disabled = false;

	const { items, total } = await service.getList(state, signal);
	if (signal.aborted) return;

	const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
	if (state.page > lastPage) {
		router.navigate(listHash({ ...state, page: lastPage }), { replace: true });
		return;
	}

	list.renderItems(items);
	paginator.render(state.page, total, PAGE_SIZE);
}

const router = new HashRouter(async route => {
	clearTimeout(searchTimer);
	request?.abort();
	request = new AbortController();
	const { signal } = request;

	listScreen.hidden = route.name !== 'list';
	detailsScreen.hidden = route.name === 'list';

	if (route.name === 'list') {
		lastList = window.location.hash;
		try {
			await showList(route.params, signal);
		} catch (error) {
			if (!signal.aborted) list.renderError(error, () => router.resolve());
		}
		return;
	}

	details.back.href = lastList;
	if (route.name === 'notFound') {
		details.showStatus('tools.pageMissing');
		return;
	}

	details.showStatus('tools.toolLoading');
	try {
		const tool = await service.getById(route.id, signal);
		if (!signal.aborted) details.render(tool);
	} catch (error) {
		if (signal.aborted) return;

		if (error.cause?.response?.status === 404) {
			details.showStatus('tools.toolMissing');
		} else {
			details.showStatus(error, () => router.resolve());
		}
	}
});

function applyFilters() {
	clearTimeout(searchTimer);
	if (search.disabled) return;
	router.navigate(listHash(readControls()));
}

search.addEventListener('input', () => {
	clearTimeout(searchTimer);
	searchTimer = setTimeout(applyFilters, 300);
});
searchForm.addEventListener('submit', event => {
	event.preventDefault();
	applyFilters();
});
category.addEventListener('change', applyFilters);
sort.addEventListener('change', applyFilters);

document.querySelector('.skip-link').addEventListener('click', event => {
	event.preventDefault();
	main.focus();
});

router.start();