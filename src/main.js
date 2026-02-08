/**
 * 贪吃蛇游戏入口
 */

class SnakeGame {
    constructor() {
        // 获取 DOM 元素
        this.canvas = document.getElementById('gameCanvas');
        this.menuContainer = document.getElementById('menuContainer');
        this.gameContainer = document.getElementById('gameContainer');
        this.scoreBoardContainer = document.getElementById('scoreBoard');
        
        // 初始化存储
        this.storage = new Storage();
        
        // 初始化 UI 组件
        this.menu = new GameMenu(this.menuContainer);
        this.scoreBoard = new ScoreBoard(this.scoreBoardContainer);
        
        // 初始化游戏
        this.game = new Game(this.canvas, this.storage);
        
        // 绑定事件
        this.bindEvents();
        
        // 显示菜单
        this.menu.show();
        this.gameContainer.classList.add('hidden');
        
        console.log('🐍 贪吃蛇游戏已加载');
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 菜单事件
        document.addEventListener('menu:start', () => this.startGame());
        document.addEventListener('menu:showLeaderboard', () => this.showLeaderboard());
        document.addEventListener('menu:settingsChange', (e) => this.handleSettingsChange(e.detail));
        
        // 游戏事件
        this.game.onScoreChange = (score) => {
            this.scoreBoard.updateScore(score);
        };
        
        this.game.onStateChange = (state) => {
            this.handleGameStateChange(state);
        };
        
        this.game.onLevelChange = (level) => {
            this.scoreBoard.updateLevel(level);
        };
    }

    /**
     * 开始游戏
     */
    startGame() {
        this.menu.hide();
        this.gameContainer.classList.remove('hidden');
        this.game.start();
    }

    /**
     * 处理游戏状态变化
     */
    handleGameStateChange(state) {
        const { GAME_STATE } = Constants;
        
        switch (state) {
            case GAME_STATE.MENU:
                this.menu.show();
                this.gameContainer.classList.add('hidden');
                this.scoreBoard.reset();
                break;
                
            case GAME_STATE.GAME_OVER:
                // 更新最高分显示
                const highScores = this.storage.getHighScores();
                if (highScores.length > 0) {
                    this.scoreBoard.updateHighScore(highScores[0].score);
                }
                break;
        }
    }

    /**
     * 显示排行榜
     */
    showLeaderboard() {
        const highScores = this.storage.getHighScores();
        this.menu.updateLeaderboard(highScores);
    }

    /**
     * 处理设置变化
     */
    handleSettingsChange(settings) {
        this.storage.saveSettings(settings);
        this.applySettings(settings);
    }

    /**
     * 应用设置
     */
    applySettings(settings) {
        // 根据难度调整速度
        switch (settings.difficulty) {
            case 'easy':
                this.game.speed = 200;
                break;
            case 'normal':
                this.game.speed = 150;
                break;
            case 'hard':
                this.game.speed = 100;
                break;
        }
        
        // 音效和振动可以在游戏逻辑中使用
        this.game.settings = settings;
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.game = new SnakeGame();
});
