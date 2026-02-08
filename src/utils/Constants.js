/**
 * 游戏常量定义
 */

const Constants = {
    // 游戏配置
    DEFAULT_SPEED: 150,
    MIN_SPEED: 50,
    MAX_SPEED: 300,
    SPEED_INCREMENT: 5,
    
    // 网格配置
    GRID_SIZE: 20,
    GRID_WIDTH: 30,
    GRID_HEIGHT: 20,
    
    // 蛇配置
    INITIAL_SNAKE_LENGTH: 3,
    
    // 食物配置
    FOOD_SCORE: 10,
    
    // 方向
    DIRECTIONS: {
        UP: { x: 0, y: -1 },
        DOWN: { x: 0, y: 1 },
        LEFT: { x: -1, y: 0 },
        RIGHT: { x: 1, y: 0 }
    },
    
    // 按键映射
    KEY_CODES: {
        UP: ['ArrowUp', 'KeyW', 'KeyK'],
        DOWN: ['ArrowDown', 'KeyS', 'KeyJ'],
        LEFT: ['ArrowLeft', 'KeyA', 'KeyH'],
        RIGHT: ['ArrowRight', 'KeyD', 'KeyL'],
        PAUSE: ['Space', 'KeyP'],
        RESTART: ['KeyR', 'Enter'],
        MENU: ['Escape', 'KeyM']
    },
    
    // 存储键名
    STORAGE_KEYS: {
        HIGH_SCORES: 'snake_high_scores',
        SETTINGS: 'snake_settings',
        LAST_PLAYED: 'snake_last_played'
    },
    
    // 本地存储最大记录数
    MAX_HIGH_SCORES: 10,
    
    // 游戏状态
    GAME_STATE: {
        MENU: 'menu',
        PLAYING: 'playing',
        PAUSED: 'paused',
        GAME_OVER: 'game_over',
        LEVEL_COMPLETE: 'level_complete'
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Constants;
}
