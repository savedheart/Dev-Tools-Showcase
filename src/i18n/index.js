import en from './en.json';
import uk from './uk.json';

const dictionaries = { en, uk };
const storageKey = 'devtools.language';
const switcher = document.querySelector('[data-language]');
const attributes = ['placeholder', 'aria-label', 'content', 'data-placeholder'];
const selector = ['[data-i18n]', ...attributes.map(name => `[data-i18n-${name}]`)].join(', ');
const parameters = new WeakMap();

function savedLanguage() {
    try {
        return localStorage.getItem(storageKey) === 'uk' ? 'uk' : 'en';
    } catch {
        return 'en';
    }
}

let language = savedLanguage();

export function translate(key, values = {}) {
    const text = dictionaries[language][key];
    return typeof text === 'string'
        ? text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match)
        : undefined;
}

export function setTranslation(element, key, values) {
    if (key) {
        element.dataset.i18n = key;
        parameters.set(element, values);
        translateElement(element);
    } else {
        delete element.dataset.i18n;
        parameters.delete(element);
        element.textContent = '';
    }
}

export function setCatalogTranslation(element, key, fallback) {
    if (en[key] === fallback) {
        setTranslation(element, key);
    } else {
        element.textContent = fallback;
    }
}

export function setRequestError(element, error) {
    const status = error.cause?.response?.status;
    if (status) {
        setTranslation(element, 'error.http', { status });
    } else if (error.cause?.code === 'ECONNABORTED') {
        setTranslation(element, 'error.timeout');
    } else if (error.cause) {
        setTranslation(element, 'error.network');
    } else {
        setTranslation(element, error.code === 'INVALID_TOTAL' ? 'error.total' : 'error.generic');
    }
}

function translateElement(element) {
    const values = parameters.get(element);
    const text = translate(element.dataset.i18n, values);
    if (text !== undefined && element.textContent !== text) {
        element.textContent = text;
    }

    for (const name of attributes) {
        const value = translate(element.getAttribute(`data-i18n-${name}`), values);
        if (value !== undefined) element.setAttribute(name, value);
    }
}

function translatePage() {
    document.documentElement.lang = language;
    switcher.value = language;
    document.querySelectorAll(selector).forEach(translateElement);
    document.dispatchEvent(new Event('languagechange'));
}

switcher.addEventListener('change', () => {
    language = switcher.value === 'uk' ? 'uk' : 'en';
    try {
        localStorage.setItem(storageKey, language);
    } catch {
        // Language switching still works for the current page.
    }
    translatePage();
});

translatePage();
