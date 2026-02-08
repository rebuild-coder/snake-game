/**
 * 蛇类 - 管理蛇的行为
 */

class Snake {
    constructor(gridWidth, gridHeight) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.segments = [];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.growing = false;
        
        this.reset();
    }

    /**
     * 重置蛇的状态
     */
    reset() {
        const startX = Math.floor(this.gridWidth / 2);
        const startY = Math.floor(this.gridHeight / 2);
        
        this.segments = [];
        this.direction = Constants.DIRECTIONS.RIGHT;
        this.nextDirection = Constants.DIRECTIONS.RIGHT;
        this.growing = false;
        
        // 创建初始蛇身
        for (let i = 0; i < Constants.INITIAL_SNAKE_LENGTH; i++) {
            this.segments.push({
                x: startX - i,
                y: startY
            });
        }
    }

    /**
     * 获取蛇头
     */
    getHead() {
        return this.segments[0];
    }

    /**
     * 获取蛇身
     */
    getSegments() {
        return [...this.segments];
    }

    /**
     * 设置方向
     */
    setDirection(direction) {
        // 防止直接反向移动
        if (direction.x !== -this.direction.x || direction.y !== -this.direction.y) {
            this.nextDirection = direction;
        }
    }

    /**
     * 移动蛇
     */
    move() {
        // 更新实际方向
        this.direction = { ...this.nextDirection };
        
        // 计算新蛇头位置
        const head = this.getHead();
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        // 将新蛇头加入
        this.segments.unshift(newHead);
        
        // 如果没有吃到食物，移除尾部
        if (!this.growing) {
            this.segments.pop();
        } else {
            this.growing = false;
        }
    }

    /**
     * 让蛇成长（吃到食物）
     */
    grow() {
        this.growing = true;
    }

    /**
     * 检查是否包含指定位置
     */
    contains(x, y) {
        return this.segments.some(segment => segment.x === x && segment.y === y);
    }

    /**
     * 检查蛇头是否在指定位置
     */
    headAt(x, y) {
        const head = this.getHead();
        return head.x === x && head.y === y;
    }

    /**
     * 获取长度
     */
    getLength() {
        return this.segments.length;
    }

    /**
     * 检查是否撞墙
     */
    checkWallCollision() {
        const head = this.getHead();
        return (
            head.x < 0 ||
            head.x >= this.gridWidth ||
            head.y < 0 ||
            head.y >= this.gridHeight
        );
    }

    /**
     * 检查是否撞到自己
     */
    checkSelfCollision() {
        const head = this.getHead();
        // 从第二个segment开始检查（跳过蛇头）
        for (let i = 1; i < this.segments.length; i++) {
            if (this.segments[i].x === head.x && this.segments[i].y === head.y) {
                return true;
            }
        }
        return false;
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Snake;
}
