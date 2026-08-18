import { Config } from '../config.js';
import { Utils } from '../utils.js';
export const Sidebar = (currentRoute, onNavigate) => {
    const navItems = Config.menuItems.map(item => {
        const isActive = currentRoute === item.id;
        return Utils.createElement('div', { 
            className: `nav-item ${isActive ? 'active' : ''}`,
            onClick: () => onNavigate(item.id)
        }, `${item.icon} ${item.label}`);
    });
    return Utils.createElement('aside', { className: 'sidebar' },
        Utils.createElement('div', { className: 'sidebar-header' }, Config.appName),
        Utils.createElement('nav', { className: 'sidebar-nav' }, ...navItems)
    );
};