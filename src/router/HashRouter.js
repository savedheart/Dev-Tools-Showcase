export class HashRouter {
	constructor(onRoute) {
		this.onRoute = onRoute;
		window.addEventListener('hashchange', () => this.resolve());
	}

	start() {
		if (!window.location.hash) {
			window.history.replaceState(null, '', '#/list');
		}

		this.resolve();
	}

	resolve() {
		const [path, query = ''] = window.location.hash.slice(1).split('?');
		const params = new URLSearchParams(query);
		const detail = path.match(/^\/item\/([1-9]\d*)$/);

		if (path === '/list') {
			this.onRoute({ name: 'list', params });
		} else if (detail) {
			this.onRoute({ name: 'details', id: detail[1] });
		} else {
			this.onRoute({ name: 'notFound' });
		}
	}

	navigate(hash, { replace = false } = {}) {
		if (hash === window.location.hash) return;

		if (replace) {
			window.history.replaceState(null, '', hash);
			this.resolve();
		} else {
			window.location.hash = hash;
		}
	}
}