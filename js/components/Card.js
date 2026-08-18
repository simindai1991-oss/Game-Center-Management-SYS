import { Utils } from '../utils.js';
export const Card = (title, contentElement, actionElement = null) => {
    const header = Utils.createElement('div', { className: 'card-header' },
        Utils.createElement('div', { className: 'card-title' }, title),
        actionElement
    );
    return Utils.createElement('div', { className: 'card' }, header, contentElement);
};