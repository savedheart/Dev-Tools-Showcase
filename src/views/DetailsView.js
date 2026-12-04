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
		this.status.textContent = message;

		if (onRetry) {
			this.status.append(' ', this.button('Retry', onRetry));
		}
	}

	button(label, onClick) {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'button button--secondary';
		button.textContent = label;
		button.addEventListener('click', onClick);
		return button;
	}

	render(tool) {
		this.status.textContent = '';

		const title = document.createElement('h1');
		title.className = 'tool-details__title';
		title.tabIndex = -1;
		title.textContent = tool.title;

		const description = document.createElement('p');
		description.textContent = tool.description;

		const metadata = document.createElement('p');
		metadata.textContent = [
			tool.category?.name || 'Uncategorized',
			`Difficulty ${tool.difficulty}/3`,
			tool.publishedAt,
		].join(' · ');

		const likes = this.button(`Like (${tool.likes})`, async () => {
			const previous = tool.likes;
			likes.disabled = true;
			likes.textContent = `Like (${previous + 1})`;
			feedback.textContent = '';

			try {
				tool = await this.service.setLikes(tool.id, previous + 1);
				likes.textContent = `Like (${tool.likes})`;
				feedback.textContent = 'Like saved.';
			} catch {
				likes.textContent = `Like (${previous})`;
				feedback.textContent = 'Could not save your like. Please try again.';
			} finally {
				likes.disabled = false;
			}
		});

		const feedback = document.createElement('p');
		feedback.setAttribute('role', 'status');
		this.content.replaceChildren(title, description, metadata, likes, feedback);

		const snippet = tool.snippets?.[0];
		if (snippet) {
			const heading = document.createElement('h2');
			heading.textContent = 'JavaScript example';

			const pre = document.createElement('pre');
			const code = document.createElement('code');
			code.textContent = snippet.code;
			pre.append(code);

			const copy = this.button('Copy example', async () => {
				try {
					await navigator.clipboard.writeText(snippet.code);
					feedback.textContent = 'Example copied.';
				} catch {
					feedback.textContent = 'Could not copy. Select the code to copy it manually.';
				}
			});

			this.content.append(heading, pre, copy);
		}

		title.focus();
	}
}