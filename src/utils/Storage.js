/**
 * 本地存储管理器
 */

class Storage {
    constructor() {
        this.storage = window.localStorage;
    }

    /**
     * 保存数据
     */
    set(key, data) {
        try {
            const serialized = JSON.stringify(data);
            this.storage.setItem(key, serialized);
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    }

    /**
     * 获取数据
     */
    get(key, defaultValue = null) {
        try {
            const serialized = this.storage.getItem(key);
            if (serialized === null) return defaultValue;
            return JSON.parse(serialized);
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    }

    /**
     * 删除数据
     */
    remove(key) {
        try {
            this.storage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    }

    /**
     * 清空所有数据
     */
    clear() {
        try {
            this.storage.clear();
            return true;
        } catch (e) {
            console.error('Storage clear error:', e);
            return false;
        }
    }

    /**
     * 保存最高分记录
     */
    saveHighScore(score, playerName = 'Player') {
        const highScores = this.get(Constants.STORAGE_KEYS.HIGH_SCORES, []);
        
        const newEntry = {
            score,
            playerName,
            date: new Date().toISOString()
        };
        
        highScores.push(newEntry);
        
        // 按分数降序排序
        highScores.sort((a, b) => b.score - a.score);
        
        // 只保留前 N 名
        const trimmed = highScores.slice(0, Constants.MAX_HIGH_SCORES);
        
        this.set(Constants.STORAGE_KEYS.HIGH_SCORES, trimmed);
        
        return trimmed;
    }

    /**
     * 获取最高分记录
     */
    getHighScores() {
        return this.get(Constants.STORAGE_KEYS.HIGH_SCORES, []);
    }

    /**
     * 保存游戏设置
     */
    saveSettings(settings) {
        const current = this.get(Constants.STORAGE_KEYS.SETTINGS, {});
        const merged = { ...current, ...settings };
        this.set(Constants.STORAGE_KEYS.SETTINGS, merged);
        return merged;
    }

    /**
     * 获取游戏设置
     */
    getSettings() {
        const defaults = {
            soundEnabled: true,
            vibrationEnabled: true,
            difficulty: 'normal',
            theme: 'dark'
        };
        
        const saved = this.get(Constants.STORAGE_KEYS.SETTINGS, {});
        return { ...defaults, ...saved };
    }

    /**
     * 保存最后游戏状态
     */
    saveLastPlayed(state) {
        const saveState = {
            ...state,
            savedAt: new Date().toISOString()
        };
        this.set(Constants.STORAGE_KEYS.LAST_PLAYED, saveState);
    }

    /**
     * 获取最后游戏状态
     */
    getLastPlayed() {
        return this.get(Constants.STORAGE_KEYS.LAST_PLAYED, null);
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}
