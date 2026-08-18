import { Utils } from '../utils.js';
export const Topbar = (title) => {
    return Utils.createElement('header', { className: 'topbar' },
        Utils.createElement('h2', { style: 'margin: 0; color: var(--primary-color); font-size: 1.2rem;' }, title)
    );
};