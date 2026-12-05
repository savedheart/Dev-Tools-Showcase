import { translate } from '../i18n/index.js';

const toggle = document.querySelector('.header__burger');
const navigation = document.getElementById(toggle.getAttribute('aria-controls'));
const desktop = window.matchMedia('(min-width: 768px)');

function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
}

function setOpen(open) {
    navigation.classList.toggle('nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));

    const label = open ? 'nav.closeMenu' : 'nav.openMenu';
    toggle.dataset.i18nAriaLabel = label;
    toggle.setAttribute('aria-label', translate(label));
}

toggle.addEventListener('click', () => setOpen(!isOpen()));

navigation.addEventListener('click', event => {
    if (isOpen() && event.target.closest('a[href]')) {
        toggle.focus();
        setOpen(false);
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
        event.preventDefault();
        toggle.focus();
        setOpen(false);
    }
});

desktop.addEventListener('change', () => {
    if (desktop.matches) setOpen(false);
});
