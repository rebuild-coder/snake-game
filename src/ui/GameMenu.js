/**
 * 游戏菜单组件
 */

class GameMenu {
    constructor(container) {
        this.container = container;
        this.init();
    }

    /**
     * 初始化菜单
     */
    init() {
        this.container.innerHTML = `
            <div class="menu-container">
                <div class="menu-title">
                    <span class="title-icon">🐍</span>
                    <span class="title-text">贪吃蛇</span>
                </div>
                <div class="menu-subtitle">经典回归</div>
                <button class="menu-btn primary" id="startBtn">
                    <span class="btn-icon">▶</span>
                    <span class="btn-text">开始游戏</span>
                </button>
                <button class="menu-btn" id="settingsBtn">
                    <span class="btn-icon">⚙</span>
                    <span class="btn-text">游戏设置</span>
                </button>
                <button class="menu-btn" id="leaderboardBtn">
                    <span class="btn-icon">🏆</span>
                    <span class="btn-text">排行榜</span>
                </button>
                <button class="menu-btn" id="helpBtn">
                    <span class="btn-icon">❓</span>
                    <span class="btn-text">游戏说明</span>
                </button>
            </div>
            
            <div class="menu-overlay hidden" id="settingsPanel">
                <div class="panel-content">
                    <h2>游戏设置</h2>
                    <div class="setting-item">
                        <label>音效</label>
                        <input type="checkbox" id="soundToggle" checked>
                    </div>
                    <div class="setting-item">
                        <label>振动</label>
                        <input type="checkbox" id="vibrationToggle" checked>
                    </div>
                    <div class="setting-item">
                        <label>难度</label>
                        <select id="difficultySelect">
                            <option value="easy">简单</option>
                            <option value="normal" selected>普通</option>
                            <option value="hard">困难</option>
                        </select>
                    </div>
                    <button class="menu-btn primary" id="closeSettingsBtn">返回</button>
                </div>
            </div>
            
            <div class="menu-overlay hidden" id="leaderboardPanel">
                <div class="panel-content">
                    <h2>排行榜</h2>
                    <div class="leaderboard-list" id="leaderboardList">
                        <!-- 动态生成 -->
                    </div>
                    <button class="menu-btn primary" id="closeLeaderboardBtn">返回</button>
                </div>
            </div>
            
            <div class="menu-overlay hidden" id="helpPanel">
                <div class="panel-content">
                    <h2>游戏说明</h2>
                    <div class="help-content">
                        <p><strong>操作方式：</strong></p>
                        <p>↑ ↓ ← → 或 W A S D 移动</p>
                        <p>空格键 暂停</p>
                        <p>R 键 重新开始</p>
                        <p><strong>游戏规则：</strong></p>
                        <p>• 吃掉食物获得分数</p>
                        <p>• 不同颜色食物分数不同</p>
                        <p>• 随着分数增加，难度提升</p>
                        <p>• 撞墙或撞到自己则游戏结束</p>
                    </div>
                    <button class="menu-btn primary" id="closeHelpBtn">明白了</button>
                </div>
            </div>
        `;
        
        this.bindEvents();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => {
            this.emit('start');
        });
        
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.showPanel('settingsPanel');
        });
        
        document.getElementById('leaderboardBtn').addEventListener('click', () => {
            this.emit('showLeaderboard');
        });
        
        document.getElementById('helpBtn').addEventListener('click', () => {
            this.showPanel('helpPanel');
        });
        
        document.getElementById('closeSettingsBtn').addEventListener('click', () => {
            this.hidePanel('settingsPanel');
            this.emit('settingsChange', this.getSettings());
        });
        
        document.getElementById('closeLeaderboardBtn').addEventListener('click', () => {
            this.hidePanel('leaderboardPanel');
        });
        
        document.getElementById('closeHelpBtn').addEventListener('click', () => {
            this.hidePanel('helpPanel');
        });
    }

    /**
     * 显示面板
     */
    showPanel(panelId) {
        document.getElementById(panelId).classList.remove('hidden');
    }

    /**
     * 隐藏面板
     */
    hidePanel(panelId) {
        document.getElementById(panelId).classList.add('hidden');
    }

    /**
     * 隐藏整个菜单
     */
    hide() {
        this.container.classList.add('hidden');
    }

    /**
     * 显示整个菜单
     */
    show() {
        this.container.classList.remove('hidden');
    }

    /**
     * 更新排行榜显示
     */
    updateLeaderboard(highScores) {
        const list = document.getElementById('leaderboardList');
        
        if (highScores.length === 0) {
            list.innerHTML = '<div class="no-scores">暂无记录</div>';
            return;
        }
        
        list.innerHTML = highScores.map((entry, index) => `
            <div class="leaderboard-item ${index < 3 ? 'top-three' : ''}">
                <span class="rank">${index + 1}</span>
                <span class="name">${entry.playerName}</span>
                <span class="score">${entry.score}</span>
                <span class="date">${new Date(entry.date).toLocaleDateString()}</span>
            </div>
        `).join('');
    }

    /**
     * 获取设置
     */
    getSettings() {
        return {
            soundEnabled: document.getElementById('soundToggle').checked,
            vibrationEnabled: document.getElementById('vibrationToggle').checked,
            difficulty: document.getElementById('difficultySelect').value
        };
    }

    /**
     * 加载设置
     */
    loadSettings(settings) {
        document.getElementById('soundToggle').checked = settings.soundEnabled;
        document.getElementById('vibrationToggle').checked = settings.vibrationEnabled;
        document.getElementById('difficultySelect').value = settings.difficulty;
    }

    /**
     * 事件发射器
     */
    emit(event, data) {
        const customEvent = new CustomEvent(`menu:${event}`, { detail: data });
        document.dispatchEvent(customEvent);
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameMenu;
}
