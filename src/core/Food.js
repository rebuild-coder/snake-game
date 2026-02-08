/**
 * 食物类 - 管理食物的生成和状态
 */

class Food {
    constructor(gridWidth, gridHeight) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.position = { x: 0, y: 0 };
        this.type = 'normal'; // normal, bonus, special
        this.bonusTime = 0;
        
        this.spawn([]);
    }

    /**
     * 生成食物
     */
    spawn(snakeSegments) {
        let validPosition = false;
        let attempts = 0;
        const maxAttempts = 100;
        
        while (!validPosition && attempts < maxAttempts) {
            this.position = {
                x: Math.floor(Math.random() * this.gridWidth),
                y: Math.floor(Math.random() * this.gridHeight)
            };
            
            // 确保不生成在蛇身上
            validPosition = !snakeSegments.some(
                seg => seg.x === this.position.x && seg.y === this.position.y
            );
            
            attempts++;
        }
        
        // 随机决定食物类型
        const rand = Math.random();
        if (rand < 0.7) {
            this.type = 'normal';
        } else if (rand < 0.9) {
            this.type = 'bonus';
        } else {
            this.type = 'special';
        }
        
        this.bonusTime = 0;
    }

    /**
     * 获取位置
     */
    getPosition() {
        return { ...this.position };
    }

    /**
     * 获取类型
     */
    getType() {
        return this.type;
    }

    /**
     * 获取分数值
     */
    getScoreValue() {
        switch (this.type) {
            case 'normal':
                return Constants.FOOD_SCORE;
            case 'bonus':
                return Constants.FOOD_SCORE * 2;
            case 'special':
                return Constants.FOOD_SCORE * 5;
            default:
                return Constants.FOOD_SCORE;
        }
    }

    /**
     * 获取食物显示配置
     */
    getDisplayConfig() {
        switch (this.type) {
            case 'normal':
                return { color: '#ff4757', symbol: '@', glow: 10 };
            case 'bonus':
                return { color: '#ffa502', symbol: '★', glow: 15 };
            case 'special':
                return { color: '#00ff88', symbol: '✦', glow: 20 };
            default:
                return { color: '#ff4757', symbol: '@', glow: 10 };
        }
    }

    /**
     * 更新（用于特殊食物的计时）
     */
    update(deltaTime) {
        if (this.type === 'special') {
            this.bonusTime += deltaTime;
        }
    }

    /**
     * 是否已过期
     */
    isExpired() {
        return this.type === 'special' && this.bonusTime > 10000; // 10秒后过期
    }

    /**
     * 获取剩余时间（百分比）
     */
    getTimeRemaining() {
        if (this.type !== 'special') return 1;
        return Math.max(0, 1 - this.bonusTime / 10000);
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Food;
}
