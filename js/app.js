import { gameContentManageView } from './views/game-content-manage.js';
import { gameCategoryManageView } from './views/game-category-manage.js';
import { globalSettingsView } from './views/global-settings.js';

const viewContainer = document.getElementById('view-container');
const pageTitle = document.getElementById('current-page-title');

// 简单的视图映射表
const viewMap = {
    'game-content-manage': {
        title: '游戏内容管理',
        render: gameContentManageView
    },
    'game-category-manage': {
        title: '游戏分类管理',
        render: gameCategoryManageView
    },
    'global-settings': {
        title: 'Game Center设置管理',
        render: globalSettingsView
    }
};

function handleMenuClick(event) {
    // 寻找点击的目标菜单项
    const menuItem = event.target.closest('.menu-item');
    if (!menuItem) return;

    // 获取目标视图 ID
    const viewId = menuItem.dataset.view;
    if (!viewId) return;

    // 更新菜单激活状态
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    menuItem.classList.add('active');

    // 加载目标视图
    loadView(viewId);
}

function loadView(viewId) {
    const viewConfig = viewMap[viewId];
    if (viewConfig) {
        // 更新面包屑标题
        pageTitle.textContent = viewConfig.title;
        // 清空容器并执行渲染逻辑
        viewContainer.innerHTML = '';
        
        // 传递容器进行渲染
        const renderResult = viewConfig.render(viewContainer);
        // 如果渲染函数返回的是 DOM 元素，则手动挂载
        if (renderResult instanceof HTMLElement) {
             viewContainer.appendChild(renderResult);
        }
    } else {
        viewContainer.innerHTML = '<div style="padding: 20px; color: red;">未找到对应模块配置</div>';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 绑定侧边栏点击事件 (事件委托)
    const sidebarMenu = document.querySelector('.sidebar-menu');
    sidebarMenu.addEventListener('click', handleMenuClick);

    // 默认加载选中的模块
    const activeMenu = document.querySelector('.menu-item.active');
    if (activeMenu && activeMenu.dataset.view) {
        loadView(activeMenu.dataset.view);
    }
});