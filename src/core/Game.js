/**
 * 游戏主控类
 */

class Game {
    constructor(canvas, storage = new Storage()) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.storage = storage;
        
        // 游戏配置
        this.gridWidth = Constants.GRID_WIDTH;
        this.gridHeight = Constants.GRID_HEIGHT;
        this.cellSize = Constants.GRID_SIZE;
        
        // 调整画布大小以适应网格
        this.canvas.width = this.gridWidth * this.cellSize;
        this.canvas.height = this.gridHeight * this.cellSize;
        
        // 游戏状态
        this.state = Constants.GAME_STATE.MENU;
        this.score = 0;
        this.level = 1;
        this.speed = Constants.DEFAULT_SPEED;
        
        // 游戏对象
        this.snake = new Snake(this.gridWidth, this.gridHeight);
        this.food = new Food(this.gridWidth, this.gridHeight);
        
        // 游戏循环
        this.gameLoop = null;
        this.lastTime = 0;
        this.accumulator = 0;
        
        // 关卡系统
        this.obstacles = [];
        this.levelThresholds = [100, 300, 600, 1000, 1500, 2000]; // 各级别所需分数
        
        // 设置
        this.settings = this.storage.getSettings();
        
        // 事件回调
        this.onScoreChange = null;
        this.onStateChange = null;
        this.onLevelChange = null;
        
        // 绑定输入
        this.bindInput();
    }

    /**
     * 绑定键盘输入
     */
    bindInput() {
        document.addEventListener('keydown', (e) => {
            this.handleInput(e);
        });
    }

    /**
     * 处理输入
     */
    handleInput(e) {
        // 阻止默认行为
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
        
        switch (this.state) {
            case Constants.GAME_STATE.MENU:
                if (e.code === 'Enter' || e.code === 'Space') {
                    this.start();
                }
                break;
                
            case Constants.GAME_STATE.PLAYING:
                if (Constants.KEY_CODES.UP.includes(e.code)) {
                    this.snake.setDirection(Constants.DIRECTIONS.UP);
                } else if (Constants.KEY_CODES.DOWN.includes(e.code)) {
                    this.snake.setDirection(Constants.DIRECTIONS.DOWN);
                } else if (Constants.KEY_CODES.LEFT.includes(e.code)) {
                    this.snake.setDirection(Constants.DIRECTIONS.LEFT);
                } else if (Constants.KEY_CODES.RIGHT.includes(e.code)) {
                    this.snake.setDirection(Constants.DIRECTIONS.RIGHT);
                } else if (Constants.KEY_CODES.PAUSE.includes(e.code)) {
                    this.pause();
                } else if (Constants.KEY_CODES.RESTART.includes(e.code)) {
                    this.restart();
                }
                break;
                
            case Constants.GAME_STATE.PAUSED:
                if (Constants.KEY_CODES.PAUSE.includes(e.code)) {
                    this.resume();
                } else if (Constants.KEY_CODES.RESTART.includes(e.code)) {
                    this.restart();
                }
                break;
                
            case Constants.GAME_STATE.GAME_OVER:
                if (Constants.KEY_CODES.RESTART.includes(e.code)) {
                    this.restart();
                } else if (e.code === 'Escape' || e.code === 'KeyM') {
                    this.toMenu();
                }
                break;
        }
    }

    /**
     * 开始游戏
     */
    start() {
        this.state = Constants.GAME_STATE.PLAYING;
        this.score = 0;
        this.level = 1;
        this.speed = Constants.DEFAULT_SPEED;
        
        this.snake.reset();
        this.food.spawn(this.snake.getSegments());
        this.obstacles = [];
        
        this.notifyStateChange();
        this.notifyScoreChange();
        this.startLoop();
    }

    /**
     * 重新开始
     */
    restart() {
        this.stopLoop();
        this.start();
    }

    /**
     * 暂停游戏
     */
    pause() {
        if (this.state === Constants.GAME_STATE.PLAYING) {
            this.state = Constants.GAME_STATE.PAUSED;
            this.notifyStateChange();
        }
    }

    /**
     * 继续游戏
     */
    resume() {
        if (this.state === Constants.GAME_STATE.PAUSED) {
            this.state = Constants.GAME_STATE.PLAYING;
            this.notifyStateChange();
        }
    }

    /**
     * 返回菜单
     */
    toMenu() {
        this.stopLoop();
        this.state = Constants.GAME_STATE.MENU;
        this.notifyStateChange();
    }

    /**
     * 开始游戏循环
     */
    startLoop() {
        this.lastTime = performance.now();
        this.accumulator = 0;
        
        const loop = (currentTime) => {
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;
            this.accumulator += deltaTime;
            
            // 更新逻辑（固定时间步长）
            while (this.accumulator >= this.speed) {
                this.update();
                this.accumulator -= this.speed;
            }
            
            // 渲染
            this.render();
            
            if (this.state === Constants.GAME_STATE.PLAYING) {
                this.gameLoop = requestAnimationFrame(loop);
            } else {
                this.render(); // 渲染最后一帧
            }
        };
        
        this.gameLoop = requestAnimationFrame(loop);
    }

    /**
     * 停止游戏循环
     */
    stopLoop() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
    }

    /**
     * 更新游戏逻辑
     */
    update() {
        if (this.state !== Constants.GAME_STATE.PLAYING) return;
        
        // 移动蛇
        this.snake.move();
        
        // 检查食物碰撞
        if (Collision.checkFoodCollision(this.snake, this.food)) {
            const points = this.food.getScoreValue();
            this.score += points;
            this.snake.grow();
            this.food.spawn(this.snake.getSegments());
            
            this.notifyScoreChange();
            this.checkLevelUp();
            
            // 加速
            if (this.speed > Constants.MIN_SPEED) {
                this.speed -= Constants.SPEED_INCREMENT;
            }
        }
        
        // 检查碰撞
        if (Collision.checkWallCollision(this.snake, this.gridWidth, this.gridHeight)) {
            this.gameOver();
            return;
        }
        
        if (Collision.checkSelfCollision(this.snake)) {
            this.gameOver();
            return;
        }
        
        if (Collision.checkObstacleCollision(this.snake, this.obstacles)) {
            this.gameOver();
            return;
        }
        
        // 更新食物（特殊食物计时）
        this.food.update(this.speed);
        if (this.food.isExpired()) {
            this.food.spawn(this.snake.getSegments());
        }
    }

    /**
     * 检查升级
     */
    checkLevelUp() {
        const newLevel = this.levelThresholds.findIndex(
            threshold => this.score < threshold
        ) + 1;
        
        if (newLevel > this.level) {
            this.level = newLevel;
            this.generateObstacles();
            this.notifyLevelChange();
        }
    }

    /**
     * 生成障碍物（关卡元素）
     */
    generateObstacles() {
        this.obstacles = [];
        
        if (this.level <= 1) return;
        
        const obstacleCount = Math.min(this.level - 1, 5);
        
        for (let i = 0; i < obstacleCount; i++) {
            const width = Math.floor(Math.random() * 3) + 2;
            const height = Math.floor(Math.random() * 3) + 2;
            
            let x, y, valid;
            let attempts = 0;
            
            do {
                valid = true;
                x = Math.floor(Math.random() * (this.gridWidth - width));
                y = Math.floor(Math.random() * (this.gridHeight - height));
                
                // 确保不在蛇附近
                const snakeHead = this.snake.getHead();
                if (Math.abs(x - snakeHead.x) < 5 && Math.abs(y - snakeHead.y) < 5) {
                    valid = false;
                }
                
                // 确保不与现有障碍物重叠
                for (const obs of this.obstacles) {
                    if (x < obs.x + obs.width && x + width > obs.x &&
                        y < obs.y + obs.height && y + height > obs.y) {
                        valid = false;
                        break;
                    }
                }
                
                attempts++;
            } while (!valid && attempts < 50);
            
            if (valid) {
                this.obstacles.push({ x, y, width, height });
            }
        }
    }

    /**
     * 游戏结束
     */
    gameOver() {
        this.state = Constants.GAME_STATE.GAME_OVER;
        this.stopLoop();
        
        // 保存最高分
        this.storage.saveHighScore(this.score);
        
        this.notifyStateChange();
        this.render();
    }

    /**
     * 渲染游戏
     */
    render() {
        // 清空画布
        this.ctx.fillStyle = '#0d1117';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.drawGrid();
        
        // 根据状态渲染
        switch (this.state) {
            case Constants.GAME_STATE.MENU:
                break;
            case Constants.GAME_STATE.PLAYING:
            case Constants.GAME_STATE.PAUSED:
                this.drawGame();
                if (this.state === Constants.GAME_STATE.PAUSED) {
                    this.drawPauseOverlay();
                }
                break;
            case Constants.GAME_STATE.GAME_OVER:
                this.drawGame();
                this.drawGameOverOverlay();
                break;
        }
    }

    /**
     * 绘制网格
     */
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            this.ctx.stroke();
        }
    }

    /**
     * 绘制游戏元素
     */
    drawGame() {
        // 绘制障碍物
        this.ctx.fillStyle = '#374151';
        for (const obs of this.obstacles) {
            this.ctx.fillRect(
                obs.x * this.cellSize + 1,
                obs.y * this.cellSize + 1,
                obs.width * this.cellSize - 2,
                obs.height * this.cellSize - 2
            );
        }
        
        // 绘制食物
        this.drawFood();
        
        // 绘制蛇
        this.drawSnake();
    }

    /**
     * 绘制食物
     */
    drawFood() {
        const pos = this.food.getPosition();
        const config = this.food.getDisplayConfig();
        
        // 发光效果
        if (config.glow > 0) {
            this.ctx.shadowColor = config.color;
            this.ctx.shadowBlur = config.glow;
        }
        
        this.ctx.fillStyle = config.color;
        this.ctx.beginPath();
        this.ctx.arc(
            pos.x * this.cellSize + this.cellSize / 2,
            pos.y * this.cellSize + this.cellSize / 2,
            this.cellSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
    }

    /**
     * 绘制蛇
     */
    drawSnake() {
        const segments = this.snake.getSegments();
        
        for (let i = segments.length - 1; i >= 0; i--) {
            const seg = segments[i];
            const isHead = i === 0;
            
            // 颜色渐变
            const alpha = 1 - (i / segments.length) * 0.5;
            const greenValue = Math.floor(200 + (55 * alpha));
            this.ctx.fillStyle = `rgba(0, ${greenValue}, 100, ${alpha})`;
            
            // 头部发光
            if (isHead) {
                this.ctx.shadowColor = '#00ff88';
                this.ctx.shadowBlur = 10;
            }
            
            // 绘制圆角矩形
            const padding = 1;
            this.ctx.beginPath();
            this.ctx.roundRect(
                seg.x * this.cellSize + padding,
                seg.y * this.cellSize + padding,
                this.cellSize - padding * 2,
                this.cellSize - padding * 2,
                5
            );
            this.ctx.fill();
            
            this.ctx.shadowBlur = 0;
            
            // 绘制蛇眼（头部）
            if (isHead) {
                this.drawSnakeEyes();
            }
        }
    }

    /**
     * 绘制蛇眼
     */
    drawSnakeEyes() {
        const head = this.snake.getHead();
        const dir = this.snake.direction;
        const eyeSize = 3;
        const eyeOffset = 5;
        const centerX = head.x * this.cellSize + this.cellSize / 2;
        const centerY = head.y * this.cellSize + this.cellSize / 2;
        
        this.ctx.fillStyle = '#fff';
        
        if (dir.x === 1) { // 向右
            this.ctx.beginPath();
            this.ctx.arc(centerX + eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.arc(centerX + eyeOffset, centerY + eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (dir.x === -1) { // 向左
            this.ctx.beginPath();
            this.ctx.arc(centerX - eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.arc(centerX - eyeOffset, centerY + eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (dir.y === -1) { // 向上
            this.ctx.beginPath();
            this.ctx.arc(centerX - eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.arc(centerX + eyeOffset, centerY - eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.fill();
        } else { // 向下
            this.ctx.beginPath();
            this.ctx.arc(centerX - eyeOffset, centerY + eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.arc(centerX + eyeOffset, centerY + eyeOffset, eyeSize, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    /**
     * 绘制暂停覆盖层
     */
    drawPauseOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('暂停', this.canvas.width / 2, this.canvas.height / 2 - 20);
        
        this.ctx.fillStyle = '#888';
        this.ctx.font = '18px Arial';
        this.ctx.fillText('按空格键继续', this.canvas.width / 2, this.canvas.height / 2 + 20);
    }

    /**
     * 绘制游戏结束覆盖层
     */
    drawGameOverOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ff4757';
        this.ctx.font = 'bold 40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`最终分数: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.fillStyle = '#888';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('按 R 重新开始 | 按 M 返回菜单', this.canvas.width / 2, this.canvas.height / 2 + 40);
    }

    /**
     * 通知分数变化
     */
    notifyScoreChange() {
        if (this.onScoreChange) {
            this.onScoreChange(this.score);
        }
    }

    /**
     * 通知状态变化
     */
    notifyStateChange() {
        if (this.onStateChange) {
            this.onStateChange(this.state);
        }
    }

    /**
     * 通知等级变化
     */
    notifyLevelChange() {
        if (this.onLevelChange) {
            this.onLevelChange(this.level);
        }
    }

    /**
     * 获取当前状态
     */
    getState() {
        return this.state;
    }

    /**
     * 获取分数
     */
    getScore() {
        return this.score;
    }

    /**
     * 获取等级
     */
    getLevel() {
        return this.level;
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}
