import { setCatalogTranslation, setRequestError, setTranslation } from '../i18n/index.js';

export class ListView {
	constructor(root, status) {
		this.root = root;
		this.status = status;
	}

	renderLoading() {
		this.root.setAttribute('aria-busy', 'true');
		this.root.replaceChildren();
		setTranslation(this.status, 'tools.loading');
	}

	renderError(error, onRetry) {
		this.root.setAttribute('aria-busy', 'false');
		this.root.replaceChildren();
		setTranslation(this.status);
		const message = document.createElement('span');
		setRequestError(message, error);

		const retry = document.createElement('button');
		retry.type = 'button';
		retry.className = 'button button--secondary';
		setTranslation(retry, 'common.retry');
		retry.addEventListener('click', onRetry);
		this.status.append(message, ' ', retry);
	}

	renderItems(items) {
		const cards = items.map(tool => {
			const item = document.createElement('li');
			item.className = 'tools__item';

			const card = document.createElement('article');
			card.className = 'tool-card';

			const title = document.createElement('h3');
			title.className = 'tool-card__title';
			setCatalogTranslation(title, `catalog.${tool.id}.title`, tool.title);

			const description = document.createElement('p');
			description.className = 'tool-card__description';
			setCatalogTranslation(description, `catalog.${tool.id}.description`, tool.description);

			const link = document.createElement('a');
			link.className = 'tool-card__link button button--primary';
			link.href = `#/item/${tool.id}`;
			setTranslation(link, 'tool.open');
			title.id = `catalog-tool-${tool.id}`;
			link.id = `catalog-open-${tool.id}`;
			link.setAttribute('aria-labelledby', `${link.id} ${title.id}`);

			card.append(title, description, link);
			item.append(card);
			return item;
		});

		this.root.replaceChildren(...cards);
		this.root.setAttribute('aria-busy', 'false');
		setTranslation(this.status, items.length ? null : 'tools.empty');
	}
}