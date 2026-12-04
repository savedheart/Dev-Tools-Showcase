import { setCatalogTranslation, setRequestError, setTranslation } from '../i18n/index.js';

export class DetailsView {
	constructor(root, service) {
		this.root = root;
		this.service = service;
		this.back = root.querySelector('[data-back]');
		this.status = root.querySelector('[data-details-status]');
		this.content = root.querySelector('[data-details-content]');
	}

	showStatus(message, onRetry) {
		this.content.replaceChildren();
		setTranslation(this.status);

		const text = document.createElement('span');
		if (typeof message === 'string') setTranslation(text, message);
		else setRequestError(text, message);
		this.status.append(text);

		if (onRetry) {
			this.status.append(' ', this.button('common.retry', onRetry));
		}
	}

	button(key, onClick, values) {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'button button--secondary';
		setTranslation(button, key, values);
		button.addEventListener('click', onClick);
		return button;
	}

	render(tool) {
		setTranslation(this.status);

		const title = document.createElement('h1');
		title.className = 'tool-details__title';
		title.tabIndex = -1;
		setCatalogTranslation(title, `catalog.${tool.id}.title`, tool.title);

		const description = document.createElement('p');
		setCatalogTranslation(description, `catalog.${tool.id}.description`, tool.description);

		const metadata = document.createElement('p');
		const category = document.createElement('span');
		if (tool.category) {
			setCatalogTranslation(category, `category.${tool.category.id}`, tool.category.name);
		} else {
			setTranslation(category, 'tool.uncategorized');
		}
		const difficulty = document.createElement('span');
		setTranslation(difficulty, 'tool.difficulty', { difficulty: tool.difficulty });
		metadata.append(category, ' · ', difficulty, ' · ', tool.publishedAt);

		const likes = this.button('tool.like', async () => {
			const previous = tool.likes;
			likes.disabled = true;
			setTranslation(likes, 'tool.like', { count: previous + 1 });
			setTranslation(feedback);

			try {
				tool = await this.service.setLikes(tool.id, previous + 1);
				setTranslation(likes, 'tool.like', { count: tool.likes });
				setTranslation(feedback, 'tool.likeSaved');
			} catch {
				setTranslation(likes, 'tool.like', { count: previous });
				setTranslation(feedback, 'tool.likeFailed');
			} finally {
				likes.disabled = false;
			}
		}, { count: tool.likes });

		const feedback = document.createElement('p');
		feedback.setAttribute('role', 'status');
		this.content.replaceChildren(title, description, metadata, likes, feedback);

		const snippet = tool.snippets?.[0];
		if (snippet) {
			const heading = document.createElement('h2');
			setTranslation(heading, 'tool.example');

			const pre = document.createElement('pre');
			const code = document.createElement('code');
			code.textContent = snippet.code;
			pre.append(code);

			const copy = this.button('tool.copy', async () => {
				try {
					await navigator.clipboard.writeText(snippet.code);
					setTranslation(feedback, 'tool.copied');
				} catch {
					setTranslation(feedback, 'tool.copyFailed');
				}
			});

			this.content.append(heading, pre, copy);
		}

		title.focus();
	}
}