import { Utils } from '../utils.js';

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