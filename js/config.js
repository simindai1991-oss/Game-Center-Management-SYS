// 游戏分类字典
export const CATEGORY_DICT = [
    { id: 'slots', name: 'Slots', sort_weight: 1 },
    { id: 'crash', name: 'Crash', sort_weight: 2 },
    { id: 'jackpot', name: 'Jackpot', sort_weight: 3 },
    { id: 'table', name: 'Table', sort_weight: 4 },
    { id: 'lottery', name: 'Lottery', sort_weight: 5 }
];

// 全局变量配置字典 (用于全局设置管理)
export const GLOBAL_SETTINGS_DICT = [
    { 
        key: 'OPEN_IN_APP', 
        name: 'Game Center游戏在app端内打开', 
        value: 1, 
        type: 'switch', // 标识为开关类型
        desc: '1: 端内打开 (H5容器), 0: 端外打开 (浏览器)' 
    },
    {
        key: 'REC_GAME_PKG',
        name: '主推游戏产品包',
        value: '10001,10002,10003,10004',
        type: 'text',
        desc: '头部主推游戏范围及排序，填入游戏ID，以英文逗号分隔'
    }
];

export let GLOBAL_JUMP_MODE = 'IN_APP'; // 默认端内

// 模拟初始的游戏列表数据 (自动生成30条)
export const MOCK_GAME_LIST = (function() {
    const list = [];
    const cats = ['slots', 'crash', 'jackpot', 'table', 'lottery'];
    
    for (let i = 1; i <= 30; i++) {
        list.push({
            game_id: String(10000 + i), // 10001, 10002...
            game_provider: 'ilotbet',
            game_name: i === 1 ? 'Aviator' : (i === 2 ? 'Cash Goal' : `Mock Game ${i}`),
            game_icon: i === 1 ? 'https://cdn.example.com/icons/aviator.png' : 'https://cdn.example.com/icons/default.png',
            game_bg: '',
            game_bg_lottie: '',
            game_category: [cats[i % cats.length]],
            game_desc: `Great game experience ${i}`,
            jump_url: `ilotbet://game?id=${10000 + i}`,
            crowd_rule: i % 4 === 0 ? String(20000 + i) : '', // 五位数字的人群规则
            sort_weight: i <= 5 ? (100 - i * 10) : null, // 仅第1-5条有排序分值
            status: i <= 15 ? 'ON_SHELF' : 'OFF_SHELF',
            is_top: i <= 3, // 前3个带有置顶标记
            operator: 'simin.dai',
            update_time: `2026-08-17 10:${String(i%60).padStart(2, '0')}:00`
        });
    }
    // 特殊处理前几个让其看起来更真实
    list[0].game_category = ['crash'];
    list[1].game_category = ['jackpot'];
    
    return list;
})();