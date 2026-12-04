export class ListView {
	constructor(root, status) {
		this.root = root;
		this.status = status;
	}

	renderLoading() {
		this.root.setAttribute('aria-busy', 'true');
		this.root.replaceChildren();
		this.status.textContent = 'Loading tools…';
	}

	renderError(message, onRetry) {
		this.root.setAttribute('aria-busy', 'false');
		this.root.replaceChildren();
		this.status.textContent = `${message} `;

		const retry = document.createElement('button');
		retry.type = 'button';
		retry.className = 'button button--secondary';
		retry.textContent = 'Retry';
		retry.addEventListener('click', onRetry);
		this.status.append(retry);
	}

	renderItems(items) {
		const cards = items.map(tool => {
			const item = document.createElement('li');
			item.className = 'tools__item';

			const card = document.createElement('article');
			card.className = 'tool-card';

			const title = document.createElement('h3');
			title.className = 'tool-card__title';
			title.textContent = tool.title;

			const description = document.createElement('p');
			description.className = 'tool-card__description';
			description.textContent = tool.description;

			const link = document.createElement('a');
			link.className = 'tool-card__link button button--primary';
			link.href = `#/item/${tool.id}`;
			link.textContent = 'Open';
			link.dataset.i18n = 'tool.open';
			link.setAttribute('aria-label', `Open ${tool.title}`);

			card.append(title, description, link);
			item.append(card);
			return item;
		});

		this.root.replaceChildren(...cards);
		this.root.setAttribute('aria-busy', 'false');
		this.status.textContent = items.length ? '' : 'No tools match your search.';
	}
}