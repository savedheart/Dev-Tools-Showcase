import en from './en.json';
import uk from './uk.json';

const dictionaries = { en, uk };
const storageKey = 'devtools.language';
const switcher = document.querySelector('[data-language]');
const selector = '[data-i18n], [data-i18n-placeholder]';

function savedLanguage() {
    try {
        return localStorage.getItem(storageKey) === 'uk' ? 'uk' : 'en';
    } catch {
        return 'en';
    }
}

let language = savedLanguage();

function translateElement(element) {
    const dictionary = dictionaries[language];
    const text = dictionary[element.dataset.i18n];
    if (typeof text === 'string' && element.textContent !== text) {
        element.textContent = text;
    }

    const placeholder = dictionary[element.dataset.i18nPlaceholder];
    if (typeof placeholder === 'string') {
        element.setAttribute('placeholder', placeholder);
    }
}

function translatePage() {
    document.documentElement.lang = language;
    switcher.value = language;
    document.querySelectorAll(selector).forEach(translateElement);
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

// The catalog inserts new cards after its API request completes.
const catalog = document.querySelector('[data-tool-list]');
if (catalog) {
    const observer = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (!(node instanceof Element)) continue;
                if (node.matches(selector)) translateElement(node);
                node.querySelectorAll(selector).forEach(translateElement);
            }
        }
    });
    observer.observe(catalog, { childList: true, subtree: true });
}
