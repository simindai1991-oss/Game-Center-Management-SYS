Game Content Manager - 结构化多文件源码 (ES6 Modules)⚠️ 运行提示：由于使用了原生的 ES6 模块 (<script type="module">)，出于浏览器的 CORS 安全策略，您不能直接双击打开 index.html。请在本地使用开发服务器（如 VS Code 的 Live Server，或命令行执行 python -m http.server / npx serve）来运行此项目。下面是按照我们之前讨论的逻辑目录结构，彻底拆分后的各个文件源码。目录结构/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── app.js
    ├── config.js
    ├── utils.js
    ├── data/
    │   └── store.js
    ├── components/
    │   ├── Sidebar.js
    │   ├── Topbar.js
    │   └── Card.js
    └── views/
        ├── Dashboard.js
        ├── ItemManagement.js
        └── Placeholder.js
1. 入口文件index.html应用的主入口，负责引入基础样式和初始化应用的 ES 模块。<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Game Content Manager</title>
    <!-- 引入外部 CSS -->
    <link rel="stylesheet" href="./css/style.css">
</head>
<body>

    <!-- 挂载点 -->
    <div id="app">
        <div style="width:100%; display:flex; justify-content:center; align-items:center; height:100vh;">
            <h2>Loading Game Manager...</h2>
        </div>
    </div>

    <!-- 以 Module 形式引入主逻辑，会自动处理依赖关系 -->
    <script type="module" src="./js/app.js"></script>
</body>
</html>
2. 样式文件/css/style.css应用的全局和组件样式。:root {
    --primary-color: #2c3e50;
    --secondary-color: #34495e;
    --accent-color: #3498db;
    --success-color: #2ecc71;
    --danger-color: #e74c3c;
    --bg-color: #ecf0f1;
    --surface-color: #ffffff;
    --text-main: #333333;
    --text-light: #7f8c8d;
    --border-color: #bdc3c7;
    --radius-md: 6px;
    --shadow-sm: 0 2px 4px rgba(0,0,0,0.1);
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: var(--bg-color);
    color: var(--text-main);
    line-height: 1.6;
}

/* Layout */
#app { display: flex; height: 100vh; overflow: hidden; }

.sidebar { width: 250px; background-color: var(--primary-color); color: white; display: flex; flex-direction: column; }
.sidebar-header { padding: 20px; background-color: var(--secondary-color); text-align: center; font-weight: bold; font-size: 1.2rem; letter-spacing: 1px; }
.sidebar-nav { flex: 1; padding-top: 20px; }
.nav-item { padding: 15px 25px; cursor: pointer; transition: background-color 0.2s; display: flex; align-items: center; gap: 10px; }
.nav-item:hover, .nav-item.active { background-color: var(--accent-color); }

.main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.topbar { height: 60px; background-color: var(--surface-color); border-bottom: 1px solid var(--border-color); display: flex; align-items: center; padding: 0 20px; box-shadow: var(--shadow-sm); z-index: 10; }
.view-container { flex: 1; padding: 20px; overflow-y: auto; background-color: var(--bg-color); }

/* Components */
.card { background-color: var(--surface-color); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); padding: 20px; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid var(--border-color); }
.card-title { font-size: 1.1rem; font-weight: 600; color: var(--primary-color); }

.btn { padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: opacity 0.2s; color: white; }
.btn:hover { opacity: 0.9; }
.btn-primary { background-color: var(--accent-color); }
.btn-success { background-color: var(--success-color); }
.btn-danger { background-color: var(--danger-color); }
.btn-sm { padding: 4px 8px; font-size: 0.85rem; }

/* Tables */
.data-table { width: 100%; border-collapse: collapse; }
.data-table th, .data-table td { padding: 12px 15px; text-align: left; border-bottom: 1px solid var(--border-color); }
.data-table th { background-color: #f8f9fa; font-weight: 600; color: var(--secondary-color); }
.data-table tr:hover { background-color: #f1f4f6; }
3. 核心配置与工具类/js/config.jsexport const Config = {
    appName: 'Game Content Manager',
    version: '0.1.0',
    defaultRoute: 'dashboard',
    menuItems: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'items', label: 'Item Management', icon: '⚔️' },
        { id: 'enemies', label: 'Enemy Config', icon: '👾' },
        { id: 'settings', label: 'System Settings', icon: '⚙️' }
    ]
};
/js/utils.jsexport const Utils = {
    /**
     * 简化 DOM 创建的工具函数
     */
    createElement: (tag, attributes = {}, ...children) => {
        const el = document.createElement(tag);
        
        for (const key in attributes) {
            if (key.startsWith('on') && typeof attributes[key] === 'function') {
                const eventName = key.toLowerCase().substring(2);
                el.addEventListener(eventName, attributes[key]);
            } else if (key === 'className') {
                el.className = attributes[key];
            } else if (key === 'innerHTML') {
                el.innerHTML = attributes[key];
            } else {
                el.setAttribute(key, attributes[key]);
            }
        }

        children.forEach(child => {
            if (!child) return;
            if (typeof child === 'string' || typeof child === 'number') {
                el.appendChild(document.createTextNode(child));
            } else if (child instanceof Node) {
                el.appendChild(child);
            }
        });

        return el;
    },
    
    // 简单的 ID 生成器
    generateId: () => '_' + Math.random().toString(36).substr(2, 9)
};
4. 数据层/js/data/store.jsimport { Utils } from '../utils.js';

export const DataStore = {
    items: [
        { id: 'i1', name: 'Health Potion', type: 'Consumable', value: 50, rarity: 'Common' },
        { id: 'i2', name: 'Iron Sword', type: 'Weapon', value: 120, rarity: 'Uncommon' },
        { id: 'i3', name: 'Dragon Scale', type: 'Material', value: 500, rarity: 'Rare' }
    ],
    
    getItems: function() { return [...this.items]; },
    
    addItem: function(item) {
        const newItem = { ...item, id: Utils.generateId() };
        this.items.push(newItem);
        return newItem;
    },
    
    deleteItem: function(id) {
        this.items = this.items.filter(i => i.id !== id);
    }
};
5. UI 组件/js/components/Sidebar.jsimport { Config } from '../config.js';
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
/js/components/Topbar.jsimport { Utils } from '../utils.js';

export const Topbar = (title) => {
    return Utils.createElement('header', { className: 'topbar' },
        Utils.createElement('h2', { style: 'margin: 0; color: var(--primary-color); font-size: 1.2rem;' }, title)
    );
};
/js/components/Card.jsimport { Utils } from '../utils.js';

export const Card = (title, contentElement, actionElement = null) => {
    const header = Utils.createElement('div', { className: 'card-header' },
        Utils.createElement('div', { className: 'card-title' }, title),
        actionElement
    );
    return Utils.createElement('div', { className: 'card' }, header, contentElement);
};
6. 视图层/js/views/Dashboard.jsimport { Utils } from '../utils.js';
import { Card } from '../components/Card.js';
import { DataStore } from '../data/store.js';

export const Dashboard = () => {
    const container = Utils.createElement('div', {});
    
    const statsContent = Utils.createElement('div', { innerHTML: `
        <p>Welcome to the Game Content Manager.</p>
        <div style="display:flex; gap: 20px; margin-top: 20px;">
            <div style="background:#f0f7fb; padding:15px; border-radius:4px; flex:1;">
                <h3>Total Items</h3>
                <p style="font-size:2rem; font-weight:bold; color:var(--accent-color);">${DataStore.getItems().length}</p>
            </div>
            <div style="background:#fef5f6; padding:15px; border-radius:4px; flex:1;">
                <h3>System Status</h3>
                <p style="font-size:1.2rem; color:var(--success-color); margin-top:10px;">Online</p>
            </div>
        </div>
    ` });
    
    container.appendChild(Card('System Overview', statsContent));
    return container;
};
/js/views/ItemManagement.jsimport { Utils } from '../utils.js';
import { Card } from '../components/Card.js';
import { DataStore } from '../data/store.js';

export const ItemManagement = (appContext) => {
    const container = Utils.createElement('div', {});
    const items = DataStore.getItems();
    
    const renderTable = () => {
        if (items.length === 0) return Utils.createElement('p', {}, 'No items found.');
        
        const tbody = Utils.createElement('tbody', {});
        items.forEach(item => {
            const tr = Utils.createElement('tr', {},
                Utils.createElement('td', {}, item.name),
                Utils.createElement('td', {}, item.type),
                Utils.createElement('td', {}, item.rarity),
                Utils.createElement('td', {}, item.value.toString()),
                Utils.createElement('td', {}, 
                    Utils.createElement('button', { 
                        className: 'btn btn-danger btn-sm',
                        onClick: () => {
                            DataStore.deleteItem(item.id);
                            appContext.refreshView();
                        }
                    }, 'Delete')
                )
            );
            tbody.appendChild(tr);
        });

        return Utils.createElement('table', { className: 'data-table' },
            Utils.createElement('thead', {}, 
                Utils.createElement('tr', {}, 
                    Utils.createElement('th', {}, 'Name'),
                    Utils.createElement('th', {}, 'Type'),
                    Utils.createElement('th', {}, 'Rarity'),
                    Utils.createElement('th', {}, 'Value'),
                    Utils.createElement('th', {}, 'Actions')
                )
            ),
            tbody
        );
    };

    const addBtn = Utils.createElement('button', { 
        className: 'btn btn-primary',
        onClick: () => alert('Add Item Dialog (To be implemented)') 
    }, '+ Add New Item');

    container.appendChild(Card('Game Items Database', renderTable(), addBtn));
    
    return container;
};
/js/views/Placeholder.jsimport { Utils } from '../utils.js';
import { Card } from '../components/Card.js';

export const Placeholder = (title) => {
    const container = Utils.createElement('div', {});
    const content = Utils.createElement('div', { 
        style: 'padding: 40px; text-align: center; color: var(--text-light);',
        innerHTML: `<h3>${title} Module</h3><p>This module is currently under development.</p>`
    });
    container.appendChild(Card('Notice', content));
    return container;
};
7. 主控逻辑/js/app.js这是拉起各个模块、管理路由的主应用类。// 引入所有必要的模块
import { Config } from './config.js';
import { Utils } from './utils.js';
import { Sidebar } from './components/Sidebar.js';
import { Topbar } from './components/Topbar.js';
import { Dashboard } from './views/Dashboard.js';
import { ItemManagement } from './views/ItemManagement.js';
import { Placeholder } from './views/Placeholder.js';

class App {
    constructor(rootId) {
        this.rootElement = document.getElementById(rootId);
        this.currentRoute = Config.defaultRoute;
        
        this.sidebarContainer = null;
        this.mainContentContainer = null;
        this.topbarContainer = null;
        this.viewContainer = null;
    }

    init() {
        console.log(`Starting ${Config.appName} v${Config.version}...`);
        this.buildLayout();
        this.updateView();
    }

    buildLayout() {
        this.rootElement.innerHTML = ''; 

        this.sidebarContainer = Utils.createElement('div', { style: 'display: contents;' }); 
        this.mainContentContainer = Utils.createElement('div', { className: 'main-content' });
        
        this.topbarContainer = Utils.createElement('div', { style: 'display: contents;' });
        this.viewContainer = Utils.createElement('main', { className: 'view-container' });

        this.mainContentContainer.appendChild(this.topbarContainer);
        this.mainContentContainer.appendChild(this.viewContainer);

        this.rootElement.appendChild(this.sidebarContainer);
        this.rootElement.appendChild(this.mainContentContainer);
    }

    navigate(routeId) {
        if (this.currentRoute === routeId) return;
        this.currentRoute = routeId;
        this.updateView();
    }
    
    refreshView() {
        this.updateView();
    }

    updateView() {
        // 1. Sidebar
        this.sidebarContainer.innerHTML = '';
        const sidebar = Sidebar(this.currentRoute, (id) => this.navigate(id));
        this.sidebarContainer.appendChild(sidebar);

        const routeConfig = Config.menuItems.find(item => item.id === this.currentRoute) || Config.menuItems[0];

        // 2. Topbar
        this.topbarContainer.innerHTML = '';
        const topbar = Topbar(routeConfig.label);
        this.topbarContainer.appendChild(topbar);

        // 3. View Content
        this.viewContainer.innerHTML = '';
        let viewContent;
        
        switch (this.currentRoute) {
            case 'dashboard':
                viewContent = Dashboard();
                break;
            case 'items':
                viewContent = ItemManagement(this); 
                break;
            case 'enemies':
            case 'settings':
                viewContent = Placeholder(routeConfig.label);
                break;
            default:
                viewContent = Dashboard();
        }

        this.viewContainer.appendChild(viewContent);
    }
}

// 应用启动点
document.addEventListener('DOMContentLoaded', () => {
    const gameManager = new App('app');
    gameManager.init();
});
