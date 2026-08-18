import { createElement, getCurrentTimeStr } from '../utils.js';
import { CATEGORY_DICT, MOCK_GAME_LIST } from '../config.js';

let tableData = [...CATEGORY_DICT];
let currentEditId = null;

export function gameCategoryManageView(container) {
    const wrapper = createElement('div', { className: 'category-manage-wrapper' });
    
    // 构建顶部搜索和操作栏
    const actionBar = buildActionBar();
    wrapper.appendChild(actionBar);

    // 构建表格区
    const tableContainer = createElement('div', { id: 'category-table-container' });
    wrapper.appendChild(tableContainer);
    
    // 初始化渲染表格
    renderTable(tableContainer);

    // 构建弹窗 DOM (默认隐藏)
    const modal = buildEditModal();
    document.body.appendChild(modal);

    return wrapper;
}

function buildActionBar() {
    const bar = createElement('div', { className: 'search-form', style: 'justify-content: flex-end;' });

    // 搜索框（简单的按名称搜索）
    const nameSearch = createElement('div', { className: 'form-item' }, [
        createElement('input', { type: 'text', id: 'search-cat-name', className: 'form-control', placeholder: '分类名称' })
    ]);
    
    // 操作按钮
    const actions = createElement('div', { className: 'form-item' }, [
        createElement('button', { 
            className: 'btn btn-primary', 
            style: 'margin-right: 10px;',
            onclick: handleSearch
        }, '搜索'),
        createElement('button', { 
            className: 'btn btn-default', 
            style: 'margin-right: 10px;',
            onclick: () => {
                document.getElementById('search-cat-name').value = '';
                handleSearch();
            }
        }, '重置'),
        createElement('button', { 
            className: 'btn btn-primary', 
            onclick: () => openEditModal()
        }, '+ 新增分类')
    ]);

    bar.appendChild(nameSearch);
    bar.appendChild(actions);

    return bar;
}

function renderTable(container) {
    if (!container) container = document.getElementById('category-table-container');
    container.innerHTML = '';

    if (tableData.length === 0) {
        container.appendChild(createElement('div', { style: 'text-align:center; padding: 40px; color:#999; border:1px solid #eee; border-radius:4px;' }, '暂无分类数据'));
        return;
    }

    const table = createElement('table', { className: 'data-table' });
    
    // 表头
    const thead = createElement('thead', {}, [
        createElement('tr', {}, [
            createElement('th', {}, '分类标识 (ID)'),
            createElement('th', {}, '分类名称'),
            createElement('th', {}, '排序'),
            createElement('th', {}, '操作')
        ])
    ]);
    table.appendChild(thead);

    // 表体
    const tbody = createElement('tbody');
    // 按排序权重升序展示，若无权重则排到最后
    const sortedData = [...tableData].sort((a, b) => {
        const weightA = a.sort_weight != null ? a.sort_weight : 9999;
        const weightB = b.sort_weight != null ? b.sort_weight : 9999;
        return weightA - weightB;
    });

    sortedData.forEach(row => {
        const tr = createElement('tr');
        
        // 分类标识符不能编辑的基础ID
        tr.appendChild(createElement('td', {}, row.id));
        tr.appendChild(createElement('td', { style: 'font-weight: 500;' }, row.name));
        
        // 排序权重处理可空
        const weightVal = (row.sort_weight !== null && row.sort_weight !== undefined && row.sort_weight !== '') ? row.sort_weight : '--';
        tr.appendChild(createElement('td', {}, String(weightVal)));
        
        // 操作列
        const actionTd = createElement('td', { className: 'action-links' });
        
        const editBtn = createElement('button', {}, '编辑');
        editBtn.onclick = () => openEditModal(row.id);
        actionTd.appendChild(editBtn);
        
        const delBtn = createElement('button', { className: 'text-danger' }, '删除');
        delBtn.onclick = () => handleDelete(row.id, row.name);
        actionTd.appendChild(delBtn);

        tr.appendChild(actionTd);
        tbody.appendChild(tr);
    });
    
    table.appendChild(tbody);
    container.appendChild(table);
}

function handleSearch() {
    const nameVal = document.getElementById('search-cat-name').value.toLowerCase().trim();
    tableData = CATEGORY_DICT.filter(item => {
        if(nameVal) {
            return item.name.toLowerCase().includes(nameVal) || item.id.toLowerCase().includes(nameVal);
        }
        return true;
    });
    renderTable();
}

function handleDelete(id, name) {
    // 1. 检查引用约束
    let isReferenced = false;
    for (let i = 0; i < MOCK_GAME_LIST.length; i++) {
        const gameCats = MOCK_GAME_LIST[i].game_category;
        if (Array.isArray(gameCats) && gameCats.includes(id)) {
            isReferenced = true;
            break;
        } else if (gameCats === id) {
            isReferenced = true;
            break;
        }
    }

    if (isReferenced) {
        // 如果被引用，阻止删除并提示（使用自定义弹窗模拟）
        showAlertDialog(`删除失败！<br/>当前分类 [${name}] 已被游戏绑定引用，不允许删除。`);
        return;
    }

    // 2. 二次确认删除
    showConfirmDialog(`确定要删除分类 [${name}] 吗？`, () => {
        const idx = CATEGORY_DICT.findIndex(c => c.id === id);
        if (idx > -1) {
            CATEGORY_DICT.splice(idx, 1); // 从数据源删除
            handleSearch(); // 重新渲染
        }
    });
}

function buildEditModal() {
    const overlay = createElement('div', { id: 'category-modal', className: 'modal-overlay' });
    const content = createElement('div', { className: 'modal-content', style: 'width: 500px;' });
    
    // Header
    const header = createElement('div', { className: 'modal-header' }, [
        createElement('h3', { id: 'cat-modal-title', className: 'modal-title' }, '新增分类'),
        createElement('button', { className: 'modal-close', onclick: closeEditModal }, '×')
    ]);

    // Body
    const body = createElement('div', { className: 'modal-body dialog-form' });
    
    const createInputItem = (label, id, required = false, desc = '') => {
        const item = createElement('div', { className: 'form-item' }, [
            createElement('label', { className: required ? 'required' : '' }, label)
        ]);
        const contentDiv = createElement('div', { className: 'item-content' });
        contentDiv.appendChild(createElement('input', { type: 'text', id: `form-cat-${id}`, className: 'form-control' }));
        if(desc) contentDiv.appendChild(createElement('div', { className: 'form-desc' }, desc));
        item.appendChild(contentDiv);
        return item;
    };

    // 对于新增，需要输入标识符 (ID)；对于编辑，ID是不可改的。 这里为了简单，新增时也由用户输入。
    body.appendChild(createInputItem('分类标识符', 'id', true, '例如: table, 纯英文字母，作为系统唯一ID'));
    body.appendChild(createInputItem('分类名称', 'name', true, '例如: Table Games'));
    
    const weightItem = createElement('div', { className: 'form-item' }, [
        createElement('label', {}, '排序')
    ]);
    const weightContent = createElement('div', { className: 'item-content' });
    weightContent.appendChild(createElement('input', { type: 'number', id: 'form-cat-weight', className: 'form-control', placeholder: '例如: 1、2、3...' }));
    weightItem.appendChild(weightContent);
    body.appendChild(weightItem);

    // Footer
    const footer = createElement('div', { className: 'modal-footer' }, [
        createElement('button', { className: 'btn btn-default', onclick: closeEditModal }, '取消'),
        createElement('button', { className: 'btn btn-primary', onclick: saveCategoryData }, '保存')
    ]);

    content.appendChild(header);
    content.appendChild(body);
    content.appendChild(footer);
    overlay.appendChild(content);

    return overlay;
}

function openEditModal(catId = null) {
    currentEditId = catId;
    const modal = document.getElementById('category-modal');
    const title = document.getElementById('cat-modal-title');
    const idInput = document.getElementById('form-cat-id');
    const nameInput = document.getElementById('form-cat-name');
    const weightInput = document.getElementById('form-cat-weight');
    
    // 重置
    idInput.value = '';
    nameInput.value = '';
    weightInput.value = '';
    idInput.disabled = false; // 新增时允许输入

    if (catId) {
        title.textContent = '编辑分类';
        const cat = CATEGORY_DICT.find(c => c.id === catId);
        if (cat) {
            idInput.value = cat.id;
            idInput.disabled = true; // 编辑时不允许修改ID
            nameInput.value = cat.name;
            weightInput.value = (cat.sort_weight !== null && cat.sort_weight !== undefined) ? cat.sort_weight : '';
        }
    } else {
        title.textContent = '新增分类';
    }

    modal.classList.add('active');
}

function closeEditModal() {
    document.getElementById('category-modal').classList.remove('active');
    currentEditId = null;
}

function saveCategoryData() {
    const idVal = document.getElementById('form-cat-id').value.trim();
    const nameVal = document.getElementById('form-cat-name').value.trim();
    const weightStr = document.getElementById('form-cat-weight').value.trim();
    const weightVal = weightStr === '' ? null : parseInt(weightStr);

    if (!idVal || !nameVal) {
        showAlertDialog('标识符和名称不能为空');
        return;
    }

    if (currentEditId) {
        // 编辑模式
        const idx = CATEGORY_DICT.findIndex(c => c.id === currentEditId);
        if (idx > -1) {
            CATEGORY_DICT[idx].name = nameVal;
            CATEGORY_DICT[idx].sort_weight = weightVal;
        }
    } else {
        // 新增模式
        // 检查 ID 是否已存在
        if (CATEGORY_DICT.find(c => c.id === idVal)) {
            showAlertDialog(`标识符 "${idVal}" 已存在，请使用其他标识符`);
            return;
        }
        CATEGORY_DICT.push({
            id: idVal,
            name: nameVal,
            sort_weight: weightVal
        });
    }

    closeEditModal();
    handleSearch(); // 刷新表格
}

function showAlertDialog(message) {
    const overlay = createElement('div', { className: 'modal-overlay active', style: 'z-index: 2000;' });
    const content = createElement('div', { className: 'modal-content', style: 'width: 400px; text-align: center; padding: 30px 20px;' });
    
    const title = createElement('h4', { style: 'margin-bottom: 20px; font-weight: normal; color: #ff4d4f; line-height: 1.5;' });
    title.innerHTML = message;
    
    const confirmBtn = createElement('button', { className: 'btn btn-primary' }, '我知道了');
    confirmBtn.onclick = () => document.body.removeChild(overlay);
    
    content.appendChild(title);
    content.appendChild(confirmBtn);
    overlay.appendChild(content);
    document.body.appendChild(overlay);
}

function showConfirmDialog(message, onConfirm) {
    const overlay = createElement('div', { className: 'modal-overlay active', style: 'z-index: 2000;' });
    const content = createElement('div', { className: 'modal-content', style: 'width: 400px; text-align: center; padding: 30px 20px;' });
    
    const title = createElement('h4', { style: 'margin-bottom: 20px; font-weight: 500;' }, message);
    const btnGroup = createElement('div', { style: 'display: flex; justify-content: center; gap: 15px;' });
    
    const cancelBtn = createElement('button', { className: 'btn btn-default' }, '取消');
    cancelBtn.onclick = () => document.body.removeChild(overlay);
    
    const confirmBtn = createElement('button', { className: 'btn btn-danger' }, '删除');
    confirmBtn.onclick = () => {
        onConfirm();
        document.body.removeChild(overlay);
    };

    btnGroup.appendChild(cancelBtn);
    btnGroup.appendChild(confirmBtn);
    content.appendChild(title);
    content.appendChild(btnGroup);
    overlay.appendChild(content);

    document.body.appendChild(overlay);
}