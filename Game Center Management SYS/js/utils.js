/**
 * DOM 元素创建辅助函数
 * @param {string} tag 标签名
 * @param {object} attributes 属性对象
 * @param {Array|string} children 子元素或文本
 * @returns {HTMLElement}
 */
export function createElement(tag, attributes = {}, children = []) {
    const el = document.createElement(tag);
    
    for (const key in attributes) {
        if (key.startsWith('on') && typeof attributes[key] === 'function') {
            const eventName = key.substring(2).toLowerCase();
            el.addEventListener(eventName, attributes[key]);
        } else if (key === 'className') {
            el.className = attributes[key];
        } else if (key === 'dataset') {
            for (const dataKey in attributes.dataset) {
                el.dataset[dataKey] = attributes.dataset[dataKey];
            }
        } else {
            el.setAttribute(key, attributes[key]);
        }
    }

    const appendChild = (child) => {
        if (typeof child === 'string' || typeof child === 'number') {
            el.appendChild(document.createTextNode(child));
        } else if (child instanceof HTMLElement) {
            el.appendChild(child);
        }
    };

    if (Array.isArray(children)) {
        children.forEach(appendChild);
    } else if (children) {
        appendChild(children);
    }

    return el;
}

/**
 * 简单的日期格式化
 */
export function getCurrentTimeStr() {
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/**
 * 字典值转换辅助函数
 */
export function getDictName(dictArray, id, defaultVal = '--') {
    const item = dictArray.find(item => item.id === id);
    return item ? item.name : defaultVal;
}