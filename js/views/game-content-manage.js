import { createElement, getCurrentTimeStr, getDictName } from '../utils.js';
import { CATEGORY_DICT, MOCK_GAME_LIST, GLOBAL_JUMP_MODE } from '../config.js';

let tableData = [...MOCK_GAME_LIST];
let currentEditId = null;

export function gameContentManageView(container) {
    const wrapper = createElement('div', { className: 'game-manage-wrapper' });
    
    // 构建顶部搜索和操作栏
    const actionBar = buildActionBar();
    wrapper.appendChild(actionBar);

    // 构建表格区
    const tableContainer = createElement('div', { id: 'game-table-container' });
    wrapper.appendChild(tableContainer);
    
    // 初始化渲染表格
    renderTable(tableContainer);

    // 构建弹窗 DOM (默认隐藏)
    const modal = buildEditModal();
    document.body.appendChild(modal);

    return wrapper;
}

function buildActionBar() {
    const bar = createElement('div', { className: 'search-form' });

    // 搜索条件区
    const searchConditions = [
        createElement('div', { className: 'form-item' }, [
            createElement('label', {}, '游戏ID'),
            createElement('input', { type: 'text', id: 'search-id', className: 'form-control', placeholder: '精确搜索' })
        ]),
        createElement('div', { className: 'form-item' }, [
            createElement('label', {}, '游戏名称'),
            createElement('input', { type: 'text', id: 'search-name', className: 'form-control', placeholder: '模糊搜索' })
        ]),
        createElement('div', { className: 'form-item' }, [
            createElement('label', {}, '分类'),
            createSelect('search-category', [{id:'', name:'全部'}].concat(CATEGORY_DICT))
        ]),
        createElement('div', { className: 'form-item' }, [
            createElement('label', {}, '状态'),
            createSelect('search-status', [
                {id: '', name: '全部'},
                {id: 'ON_SHELF', name: '已上架'},
                {id: 'OFF_SHELF', name: '已下架'}
            ])
        ])
    ];

    const actions = createElement('div', { className: 'form-item', style: 'margin-left: auto;' }, [
        createElement('button', { 
            className: 'btn btn-primary', 
            style: 'margin-right: 10px;',
            onclick: handleSearch 
        }, '搜索'),
        createElement('button', { 
            className: 'btn btn-default', 
            style: 'margin-right: 10px;',
            onclick: resetSearch
        }, '重置'),
        createElement('button', { 
            className: 'btn btn-primary',
            onclick: () => openEditModal()
        }, '+ 新增游戏')
    ]);

    searchConditions.forEach(el => bar.appendChild(el));
    bar.appendChild(actions);

    return bar;
}

function renderTable(container) {
    if (!container) container = document.getElementById('game-table-container');
    container.innerHTML = '';

    if (tableData.length === 0) {
        container.appendChild(createElement('div', { style: 'text-align:center; padding: 40px; color:#999;' }, '暂无数据'));
        return;
    }

    const table = createElement('table', { className: 'data-table' });
    
    // 表头
    const thead = createElement('thead', {}, [
        createElement('tr', {}, [
            createElement('th', {}, '游戏ID'),
            createElement('th', {}, '游戏图标'),
            createElement('th', {}, '游戏名称'),
            createElement('th', {}, '分类'),
            createElement('th', {}, '状态'),
            createElement('th', {}, '标记'),
            createElement('th', {}, '排序分值'),
            createElement('th', {}, '操作人'),
            createElement('th', {}, '更新时间'),
            createElement('th', {}, '操作')
        ])
    ]);
    table.appendChild(thead);

    // 表体
    const tbody = createElement('tbody');
    tableData.forEach(row => {
        const tr = createElement('tr');
        
        tr.appendChild(createElement('td', {}, row.game_id));
        tr.appendChild(createElement('td', {}, [
            createElement('img', { src: row.game_icon || 'https://via.placeholder.com/40', className: 'game-icon-preview' })
        ]));
        
        tr.appendChild(createElement('td', { style: 'font-weight: 500;' }, row.game_name));
        
        // 处理多分类显示
        const cats = Array.isArray(row.game_category) ? row.game_category : [row.game_category];
        const catNames = cats.map(cid => getDictName(CATEGORY_DICT, cid)).join(', ');
        tr.appendChild(createElement('td', {}, catNames || '--'));
        
        // 状态列
        const statusHtml = row.status === 'ON_SHELF' 
            ? '<span style="color:#52c41a;">● 已上架</span>' 
            : '<span style="color:#f5222d;">● 已下架</span>';
        const statusTd = createElement('td');
        statusTd.innerHTML = statusHtml;
        tr.appendChild(statusTd);

        // 标记列
        const tagHtml = row.is_top ? '<span class="tag tag-hot">置顶</span>' : '--';
        const tagTd = createElement('td');
        tagTd.innerHTML = tagHtml;
        tr.appendChild(tagTd);
        
        const weightTd = createElement('td');
        weightTd.textContent = (row.sort_weight !== null && row.sort_weight !== undefined && row.sort_weight !== '') ? String(row.sort_weight) : '--';
        tr.appendChild(weightTd);

        tr.appendChild(createElement('td', {}, row.operator));
        tr.appendChild(createElement('td', {}, row.update_time));

        // 操作列
        const actionTd = createElement('td', { className: 'action-links' });
        
        const editBtn = createElement('button', {}, '编辑');
        editBtn.onclick = () => openEditModal(row.game_id);
        
        const toggleBtn = createElement('button', {}, row.status === 'ON_SHELF' ? '下架' : '上架');
        if (row.status === 'ON_SHELF') {
            toggleBtn.classList.add('text-danger');
        }
        toggleBtn.onclick = () => toggleShelfStatus(row.game_id);

        actionTd.appendChild(editBtn);
        actionTd.appendChild(toggleBtn);
        tr.appendChild(actionTd);
        
        tbody.appendChild(tr);
    });
    
    table.appendChild(tbody);
    container.appendChild(table);
}

function handleSearch() {
    const idVal = document.getElementById('search-id').value.trim();
    const nameVal = document.getElementById('search-name').value.toLowerCase().trim();
    const catVal = document.getElementById('search-category').value;
    const statusVal = document.getElementById('search-status').value;

    tableData = MOCK_GAME_LIST.filter(item => {
        let match = true;
        if (idVal && item.game_id !== idVal) match = false;
        if (nameVal && !item.game_name.toLowerCase().includes(nameVal)) match = false;
        
        if (catVal) {
             const cats = Array.isArray(item.game_category) ? item.game_category : [item.game_category];
             if (!cats.includes(catVal)) match = false;
        }

        if (statusVal && item.status !== statusVal) match = false;
        return match;
    });

    renderTable();
}

function resetSearch() {
    document.getElementById('search-id').value = '';
    document.getElementById('search-name').value = '';
    document.getElementById('search-category').value = '';
    document.getElementById('search-status').value = '';
    tableData = [...MOCK_GAME_LIST];
    renderTable();
}

function toggleShelfStatus(id) {
    const idx = MOCK_GAME_LIST.findIndex(g => g.game_id === id);
    if (idx > -1) {
        const game = MOCK_GAME_LIST[idx];
        const isCurrentlyOn = game.status === 'ON_SHELF';
        const actionStr = isCurrentlyOn ? '下架' : '上架';
        
        showConfirmDialog(`确定要 <b>${actionStr}</b> 游戏 [${game.game_name}] 吗？`, () => {
             // 执行状态切换
             MOCK_GAME_LIST[idx].status = isCurrentlyOn ? 'OFF_SHELF' : 'ON_SHELF';
             MOCK_GAME_LIST[idx].update_time = getCurrentTimeStr();
             MOCK_GAME_LIST[idx].operator = 'simin.dai';
             handleSearch(); // 刷新表格
        });
    }
}

function showConfirmDialog(message, onConfirm) {
    const overlay = createElement('div', { className: 'modal-overlay active', style: 'z-index: 2000;' });
    const content = createElement('div', { className: 'modal-content', style: 'width: 400px; text-align: center; padding: 30px 20px;' });
    
    const title = createElement('h4', { style: 'margin-bottom: 20px; font-weight: normal;' });
    title.innerHTML = message;

    const btnGroup = createElement('div', { style: 'display: flex; justify-content: center; gap: 15px;' });
    
    const cancelBtn = createElement('button', { className: 'btn btn-default' }, '取消');
    cancelBtn.onclick = () => document.body.removeChild(overlay);
    
    const confirmBtn = createElement('button', { className: 'btn btn-primary' }, '确认');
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

function buildEditModal() {
    const overlay = createElement('div', { id: 'game-modal', className: 'modal-overlay' });
    const content = createElement('div', { className: 'modal-content' });
    
    // Header
    const header = createElement('div', { className: 'modal-header' }, [
        createElement('h3', { id: 'modal-title', className: 'modal-title' }, '新增游戏'),
        createElement('button', { className: 'modal-close', onclick: closeEditModal }, '×')
    ]);

    // Body (Form)
    const body = createElement('div', { className: 'modal-body dialog-form' });
    
    const createInputItem = (label, id, required = false, type = 'text', desc = '') => {
        const item = createElement('div', { className: 'form-item' }, [
            createElement('label', { className: required ? 'required' : '' }, label)
        ]);
        const contentDiv = createElement('div', { className: 'item-content' });
        contentDiv.appendChild(createElement('input', { type: type, id: `form-${id}`, className: 'form-control' }));
        if(desc) contentDiv.appendChild(createElement('div', { className: 'form-desc' }, desc));
        item.appendChild(contentDiv);
        return item;
    };

    const createCheckboxGroup = (label, name, dict, required = false) => {
        const item = createElement('div', { className: 'form-item' }, [
            createElement('label', { className: required ? 'required' : '' }, label)
        ]);
        const contentDiv = createElement('div', { className: 'item-content radio-group' });
        dict.forEach(opt => {
             const lbl = createElement('label', {}, [
                 createElement('input', { type: 'checkbox', name: `form-${name}`, value: opt.id }),
                 opt.name
             ]);
             contentDiv.appendChild(lbl);
        });
        item.appendChild(contentDiv);
        return item;
    };

    body.appendChild(createInputItem('游戏名称', 'game_name', true));
    body.appendChild(createInputItem('游戏图标', 'game_icon', true, 'text', '图片地址'));
    body.appendChild(createInputItem('游戏封面', 'game_bg', false, 'text', '可选，图片或json文件地址'));
    body.appendChild(createInputItem('游戏封面动画', 'game_bg_lottie', false, 'text', '可选，图片或json文件地址'));
    body.appendChild(createInputItem('跳转链接', 'jump_url', true, 'text', '例如：ilotbet://game?id=xxx'));
    
    // 分类改为 Checkbox 多选
    body.appendChild(createCheckboxGroup('分类', 'game_category', CATEGORY_DICT, true));

    // 添加游戏描述字段
    body.appendChild(createInputItem('游戏描述', 'game_desc', false, 'text', '选填，用于详情或分享展示'));

    body.appendChild(createInputItem('人群规则', 'crowd_rule', false, 'text', '请输入人群规则id'));
    body.appendChild(createInputItem('排序', 'sort_weight', false, 'number', '分值越大越靠前'));

    // 标记 (简化为只有一个置顶)
    const tagItem = createElement('div', { className: 'form-item' }, [
        createElement('label', {}, '标记')
    ]);
    const tagContent = createElement('div', { className: 'item-content radio-group' });
    tagContent.appendChild(createElement('label', {}, [ createElement('input', { type: 'checkbox', id: 'form-is_top' }), '置顶' ]));
    tagItem.appendChild(tagContent);
    body.appendChild(tagItem);

    // Footer
    const footer = createElement('div', { className: 'modal-footer' }, [
        createElement('button', { className: 'btn btn-default', onclick: closeEditModal }, '取消'),
        createElement('button', { className: 'btn btn-primary', onclick: saveGameData }, '保存')
    ]);

    content.appendChild(header);
    content.appendChild(body);
    content.appendChild(footer);
    overlay.appendChild(content);

    return overlay;
}

function openEditModal(gameId = null) {
    currentEditId = gameId;
    const modal = document.getElementById('game-modal');
    const title = document.getElementById('modal-title');
    
    // 获取表单元素
    const formFields = ['game_name', 'game_icon', 'game_bg', 'jump_url', 'crowd_rule', 'sort_weight', 'game_desc'];
    
    // 重置表单
    formFields.forEach(f => document.getElementById(`form-${f}`).value = '');
    document.querySelectorAll('input[name="form-game_category"]').forEach(cb => cb.checked = false);
    document.getElementById('form-is_top').checked = false;

    if (gameId) {
        title.textContent = '编辑游戏';
        const game = MOCK_GAME_LIST.find(g => g.game_id === gameId);
        if (game) {
            formFields.forEach(f => {
                if (document.getElementById(`form-${f}`)) {
                    let val = game[f];
                    // 处理 null 权重
                    if (f === 'sort_weight' && (val === null || val === undefined)) {
                        val = '';
                    }
                    document.getElementById(`form-${f}`).value = val || '';
                }
            });
            
            // 回填多选分类
            const cats = Array.isArray(game.game_category) ? game.game_category : [game.game_category];
            cats.forEach(cid => {
                const cb = document.querySelector(`input[name="form-game_category"][value="${cid}"]`);
                if(cb) cb.checked = true;
            });
            
            document.getElementById('form-is_top').checked = !!game.is_top;
        }
    } else {
        title.textContent = '新增游戏';
    }

    modal.classList.add('active');
}

function closeEditModal() {
    document.getElementById('game-modal').classList.remove('active');
    currentEditId = null;
}

function saveGameData() {
    // 基础必填校验
    const requiredFields = ['game_name', 'game_icon', 'jump_url'];
    for(let f of requiredFields) {
        if(!document.getElementById(`form-${f}`).value.trim()) {
            alert('请填写所有必填项 (带有*号)');
            return;
        }
    }

    // 收集勾选的分类
    const selectedCats = [];
    document.querySelectorAll('input[name="form-game_category"]:checked').forEach(cb => selectedCats.push(cb.value));
    if (selectedCats.length === 0) {
        alert('请至少选择一个游戏分类');
        return;
    }

    const weightStr = document.getElementById('form-sort_weight').value.trim();
    const weightVal = weightStr === '' ? null : parseInt(weightStr);

    const formData = {
        game_provider: 'ilotbet', // 统一写入
        game_desc: document.getElementById('form-game_desc')?.value.trim() || '',
        game_name: document.getElementById('form-game_name').value.trim(),
        game_icon: document.getElementById('form-game_icon').value.trim(),
        game_bg: document.getElementById('form-game_bg')?.value.trim() || '',
        game_bg_lottie: document.getElementById('form-game_bg_lottie')?.value.trim() || '',
        jump_url: document.getElementById('form-jump_url').value.trim(),
        game_category: selectedCats, // 保存为数组
        crowd_rule: document.getElementById('form-crowd_rule').value.trim(),
        sort_weight: weightVal,
        is_top: document.getElementById('form-is_top').checked,
        operator: 'simin.dai',
        update_time: getCurrentTimeStr()
    };

    if (currentEditId) {
        // 编辑模式
        const idx = MOCK_GAME_LIST.findIndex(g => g.game_id === currentEditId);
        if (idx > -1) {
            Object.assign(MOCK_GAME_LIST[idx], formData);
        }
    } else {
        // 新增模式
        formData.game_id = String(Math.floor(Math.random() * 90000) + 10000); // 随机五位数 ID
        formData.status = 'OFF_SHELF'; // 默认下架
        MOCK_GAME_LIST.unshift(formData); // 加到顶部
    }

    closeEditModal();
    handleSearch(); // 刷新表格
}

function createSelect(id, options) {
    const select = createElement('select', { id: id, className: 'form-control' });
    options.forEach(opt => {
        select.appendChild(createElement('option', { value: opt.id }, opt.name));
    });
    return select;
}