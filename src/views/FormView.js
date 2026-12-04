import { setRequestError, setTranslation, translate } from '../i18n/index.js';

export class FormView {
	constructor(form, service) {
		this.form = form;
		this.service = service;
		this.fields = Array.from(form.elements).filter(field => field.willValidate && field.name);
		this.button = form.querySelector('[type="submit"]');
		this.status = form.querySelector('[data-form-status]');

		form.addEventListener('submit', event => this.submit(event));
		document.addEventListener('languagechange', () => {
			for (const field of this.fields) {
				if (field.hasAttribute('aria-invalid')) this.validateField(field);
			}
		});
		for (const field of this.fields) {
			field.addEventListener('input', () => {
				if (field.hasAttribute('aria-invalid')) this.validateField(field);
			});
		}
	}

	validateField(field) {
		field.setCustomValidity('');
		const validity = field.validity;
		let key;
		let values;

		if (validity.badInput) {
			key = 'form.number';
		} else if (validity.valueMissing) {
			key = 'form.required';
		} else if (validity.patternMismatch) {
			key = 'form.name';
		} else if (validity.rangeUnderflow || validity.rangeOverflow || validity.stepMismatch) {
			key = 'form.range';
		} else if (field.minLength > 0 && field.value.trim().length < field.minLength) {
			key = 'form.min';
			values = { count: field.minLength };
		} else if (validity.tooLong) {
			key = 'form.max';
			values = { count: field.maxLength };
		}

		field.setCustomValidity(translate(key, values) ?? '');
		const valid = field.checkValidity();
		setTranslation(document.getElementById(field.getAttribute('aria-describedby')), key, values);
		if (valid) field.removeAttribute('aria-invalid');
		else field.setAttribute('aria-invalid', 'true');

		return valid;
	}

	async submit(event) {
		event.preventDefault();
		if (this.button.disabled) return;

		setTranslation(this.status);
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
		setTranslation(this.status, 'form.sending');

		try {
			await this.service.createSuggestion(payload);
			this.form.reset();
			setTranslation(this.status, 'form.sent');
		} catch (error) {
			setTranslation(this.status);
			const summary = document.createElement('span');
			const reason = document.createElement('span');
			setTranslation(summary, 'form.failed');
			setRequestError(reason, error);
			this.status.append(summary, ' ', reason);
		} finally {
			for (const field of this.fields) field.disabled = false;
			this.button.disabled = false;
		}
	}
}