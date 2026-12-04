export class Paginator {
	constructor(root, onPage) {
		this.root = root;
		this.prev = root.querySelector('[data-prev]');
		this.next = root.querySelector('[data-next]');
		this.label = root.querySelector('[data-page-label]');
		this.page = 1;

		this.prev.addEventListener('click', () => onPage(this.page - 1));
		this.next.addEventListener('click', () => onPage(this.page + 1));
	}

	hide() {
		this.root.hidden = true;
	}

	render(page, total, limit) {
		const lastPage = Math.max(1, Math.ceil(total / limit));
		this.page = page;
		this.root.hidden = total === 0;
		this.prev.disabled = page <= 1;
		this.next.disabled = page >= lastPage;
		this.label.textContent = `Page ${page} of ${lastPage} · ${total} tools`;
	}
}