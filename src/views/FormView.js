export class FormView {
	constructor(form, service) {
		this.form = form;
		this.service = service;
		this.fields = Array.from(form.elements).filter(field => field.willValidate && field.name);
		this.button = form.querySelector('[type="submit"]');
		this.status = form.querySelector('[data-form-status]');

		form.addEventListener('submit', event => this.submit(event));
		for (const field of this.fields) {
			field.addEventListener('input', () => {
				if (field.hasAttribute('aria-invalid')) this.validateField(field);
			});
		}
	}

	validateField(field) {
		field.setCustomValidity('');
		const validity = field.validity;
		let message = '';

		if (validity.badInput) {
			message = 'Enter a number.';
		} else if (validity.valueMissing) {
			message = 'This field is required.';
		} else if (validity.patternMismatch) {
			message = 'Enter a tool name with at least one non-space character.';
		} else if (validity.rangeUnderflow || validity.rangeOverflow || validity.stepMismatch) {
			message = 'Enter a whole number from 1 to 3.';
		} else if (field.minLength > 0 && field.value.trim().length < field.minLength) {
			message = `Enter at least ${field.minLength} characters, excluding outer spaces.`;
		} else if (validity.tooLong) {
			message = `Enter no more than ${field.maxLength} characters.`;
		}

		field.setCustomValidity(message);
		const valid = field.checkValidity();
		document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
		if (valid) field.removeAttribute('aria-invalid');
		else field.setAttribute('aria-invalid', 'true');

		return valid;
	}

	async submit(event) {
		event.preventDefault();
		if (this.button.disabled) return;

		this.status.textContent = '';
		const invalid = this.fields.filter(field => !this.validateField(field));
		if (invalid.length) {
			invalid[0].focus();
			return;
		}

		const values = new FormData(this.form);
		const payload = {
			title: values.get('title').trim(),
			difficulty: Number(values.get('difficulty')),
			description: values.get('description').trim(),
		};

		this.button.disabled = true;
		for (const field of this.fields) field.disabled = true;
		this.status.textContent = 'Sending suggestion…';

		try {
			await this.service.createSuggestion(payload);
			this.form.reset();
			this.status.textContent = 'Suggestion sent.';
		} catch (error) {
			this.status.textContent = `Could not send your suggestion. ${error.message}`;
		} finally {
			for (const field of this.fields) field.disabled = false;
			this.button.disabled = false;
		}
	}
}