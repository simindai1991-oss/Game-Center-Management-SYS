import { createElement, getCurrentTimeStr } from '../utils.js';
import { GLOBAL_SETTINGS_DICT } from '../config.js';

let tableData = [...GLOBAL_SETTINGS_DICT];
let currentEditKey = null;

export function globalSettingsView(container) {
    const wrapper = createElement('div', { className: 'settings-manage-wrapper' });
    
    // 构建表格区
    const tableContainer = createElement('div', { id: 'settings-table-container' });
    wrapper.appendChild(tableContainer);
    
    // 初始化渲染表格
    renderTable(tableContainer);

    // 构建弹窗 DOM (默认隐藏)
    const modal = buildEditModal();
    document.body.appendChild(modal);

    return wrapper;
}

function renderTable(container) {
    if (!container) container = document.getElementById('settings-table-container');
    container.innerHTML = '';

    if (tableData.length === 0) {
        container.appendChild(createElement('div', { style: 'text-align:center; padding: 40px; color:#999; border:1px solid #eee; border-radius:4px;' }, '暂无配置项'));
        return;
    }

    const table = createElement('table', { className: 'data-table' });
    
    // 表头
    const thead = createElement('thead', {}, [
        createElement('tr', {}, [
            createElement('th', { style: 'width: 200px;' }, '变量名 (Key)'),
            createElement('th', { style: 'width: 250px;' }, '配置说明'),
            createElement('th', {}, '当前值'),
            createElement('th', { style: 'width: 100px;' }, '操作')
        ])
    ]);
    table.appendChild(thead);

    // 表体
    const tbody = createElement('tbody');
    tableData.forEach(row => {
        const tr = createElement('tr');
        
        tr.appendChild(createElement('td', { style: 'font-family: monospace; font-weight: 500;' }, row.key));
        tr.appendChild(createElement('td', {}, [
            createElement('div', { style: 'font-weight: 500;' }, row.name),
            createElement('div', { style: 'font-size: 12px; color: #999; margin-top: 4px;' }, row.desc)
        ]));
        
        // 渲染值展示 (针对 Switch 类型特殊处理)
        const valTd = createElement('td');
        if (row.type === 'switch') {
            const statusHtml = row.value === 1 
                ? '<span class="tag tag-success">1 (开启)</span>' 
                : '<span class="tag tag-error">0 (关闭)</span>';
            valTd.innerHTML = statusHtml;
        } else {
            valTd.textContent = String(row.value);
        }
        tr.appendChild(valTd);
        
        // 操作列
        const actionTd = createElement('td', { className: 'action-links' });
        const editBtn = createElement('button', {}, '修改');
        editBtn.onclick = () => openEditModal(row.key);
        actionTd.appendChild(editBtn);

        tr.appendChild(actionTd);
        tbody.appendChild(tr);
    });
    
    table.appendChild(tbody);
    container.appendChild(table);
}

function buildEditModal() {
    const overlay = createElement('div', { id: 'settings-modal', className: 'modal-overlay' });
    const content = createElement('div', { className: 'modal-content', style: 'width: 480px;' });
    
    // Header
    const header = createElement('div', { className: 'modal-header' }, [
        createElement('h3', { className: 'modal-title' }, '修改配置'),
        createElement('button', { className: 'modal-close', onclick: closeEditModal }, '×')
    ]);

    // Body
    const body = createElement('div', { className: 'modal-body dialog-form' });
    
    // 只读的 Key 显示
    const keyItem = createElement('div', { className: 'form-item' }, [
        createElement('label', {}, '变量名')
    ]);
    const keyContent = createElement('div', { className: 'item-content' });
    keyContent.appendChild(createElement('input', { type: 'text', id: 'form-set-key', className: 'form-control', disabled: true }));
    keyItem.appendChild(keyContent);
    body.appendChild(keyItem);

    // 动态输入框 (Switch 类型用 Radio，其他用 Input)
    const valItem = createElement('div', { className: 'form-item' }, [
        createElement('label', { className: 'required' }, '变量值')
    ]);
    const valContent = createElement('div', { className: 'item-content', id: 'form-set-val-container' });
    valItem.appendChild(valContent);
    body.appendChild(valItem);

    // 提示说明
    const descItem = createElement('div', { className: 'form-item' }, [
        createElement('label', {}, ' ')
    ]);
    const descContent = createElement('div', { className: 'item-content' });
    descContent.appendChild(createElement('div', { id: 'form-set-desc', className: 'form-desc', style: 'margin-top: 0;' }));
    descItem.appendChild(descContent);
    body.appendChild(descItem);


    // Footer
    const footer = createElement('div', { className: 'modal-footer' }, [
        createElement('button', { className: 'btn btn-default', onclick: closeEditModal }, '取消'),
        createElement('button', { className: 'btn btn-primary', onclick: saveSettingsData }, '保存')
    ]);

    content.appendChild(header);
    content.appendChild(body);
    content.appendChild(footer);
    overlay.appendChild(content);

    return overlay;
}

function openEditModal(key) {
    currentEditKey = key;
    const modal = document.getElementById('settings-modal');
    const keyInput = document.getElementById('form-set-key');
    const valContainer = document.getElementById('form-set-val-container');
    const descDiv = document.getElementById('form-set-desc');
    
    valContainer.innerHTML = ''; // 清空

    const setting = GLOBAL_SETTINGS_DICT.find(s => s.key === key);
    if (setting) {
        keyInput.value = setting.key;
        descDiv.textContent = setting.desc;

        if (setting.type === 'switch') {
            // 渲染 Radio 单选组 (1 和 0)
            const radioGroup = createElement('div', { className: 'radio-group' });
            
            const lblOn = createElement('label', {}, [ 
                createElement('input', { type:'radio', name: 'set-val-radio', value: '1', checked: setting.value === 1 }), 
                '1 (开启)' 
            ]);
            const lblOff = createElement('label', {}, [ 
                createElement('input', { type:'radio', name: 'set-val-radio', value: '0', checked: setting.value === 0 }), 
                '0 (关闭)' 
            ]);

            radioGroup.appendChild(lblOn);
            radioGroup.appendChild(lblOff);
            valContainer.appendChild(radioGroup);
        } else {
            // 默认渲染 Input
            valContainer.appendChild(createElement('input', { type: 'text', id: 'form-set-val', className: 'form-control', value: setting.value }));
        }
    }

    modal.classList.add('active');
}

function closeEditModal() {
    document.getElementById('settings-modal').classList.remove('active');
    currentEditKey = null;
}

function saveSettingsData() {
    const setting = GLOBAL_SETTINGS_DICT.find(s => s.key === currentEditKey);
    if (!setting) return;

    let newVal;
    if (setting.type === 'switch') {
        const checkedRadio = document.querySelector('input[name="set-val-radio"]:checked');
        newVal = checkedRadio ? parseInt(checkedRadio.value) : setting.value;
    } else {
        const inputEl = document.getElementById('form-set-val');
        newVal = inputEl ? inputEl.value.trim() : setting.value;
        if (newVal === '') {
            alert('变量值不能为空'); // 这里用简单alert替代自定义弹窗
            return;
        }
        // 尝试转换为数字
        if(!isNaN(Number(newVal))) newVal = Number(newVal);
    }

    // 更新数据
    setting.value = newVal;

    closeEditModal();
    renderTable(); // 刷新表格
}