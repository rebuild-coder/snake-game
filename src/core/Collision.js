/**
 * 碰撞检测类
 */

class Collision {
    /**
     * 检查蛇是否撞墙
     */
    static checkWallCollision(snake, gridWidth, gridHeight) {
        const head = snake.getHead();
        return (
            head.x < 0 ||
            head.x >= gridWidth ||
            head.y < 0 ||
            head.y >= gridHeight
        );
    }

    /**
     * 检查蛇是否撞到自己
     */
    static checkSelfCollision(snake) {
        const head = snake.getHead();
        const segments = snake.getSegments();
        
        // 从第二个segment开始检查
        for (let i = 1; i < segments.length; i++) {
            if (segments[i].x === head.x && segments[i].y === head.y) {
                return true;
            }
        }
        return false;
    }

    /**
     * 检查蛇头是否在食物位置
     */
    static checkFoodCollision(snake, food) {
        const head = snake.getHead();
        const foodPos = food.getPosition();
        return head.x === foodPos.x && head.y === foodPos.y;
    }

    /**
     * 检查两个位置是否相同
     */
    static positionsEqual(pos1, pos2) {
        return pos1.x === pos2.x && pos1.y === pos2.y;
    }

    /**
     * 检查位置是否在网格内
     */
    static inBounds(x, y, gridWidth, gridHeight) {
        return x >= 0 && x < gridWidth && y >= 0 && y < gridHeight;
    }

    /**
     * 检查位置是否在蛇身上
     */
    static onSnake(x, y, snake) {
        return snake.contains(x, y);
    }

    /**
     * 检查是否撞到障碍物（关卡元素）
     */
    static checkObstacleCollision(snake, obstacles) {
        const head = snake.getHead();
        return obstacles.some(obs => 
            head.x >= obs.x && head.x < obs.x + obs.width &&
            head.y >= obs.y && head.y < obs.y + obs.height
        );
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Collision;
}
