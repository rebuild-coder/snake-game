/**
 * 分数面板组件
 */

class ScoreBoard {
    constructor(container) {
        this.container = container;
        this.score = 0;
        this.highScore = 0;
        this.level = 1;
        this.init();
    }

    /**
     * 初始化
     */
    init() {
        this.container.innerHTML = `
            <div class="score-item">
                <div class="score-label">当前分数</div>
                <div class="score-value" id="currentScore">0</div>
            </div>
            <div class="score-item">
                <div class="score-label">最高分</div>
                <div class="score-value" id="highScore">0</div>
            </div>
            <div class="score-item">
                <div class="score-label">关卡</div>
                <div class="score-value" id="level">1</div>
            </div>
        `;
        
        this.currentScoreEl = document.getElementById('currentScore');
        this.highScoreEl = document.getElementById('highScore');
        this.levelEl = document.getElementById('level');
    }

    /**
     * 更新分数
     */
    updateScore(score) {
        this.score = score;
        this.animateScore(this.currentScoreEl, score);
    }

    /**
     * 更新最高分
     */
    updateHighScore(highScore) {
        this.highScore = highScore;
        this.animateScore(this.highScoreEl, highScore);
    }

    /**
     * 更新关卡
     */
    updateLevel(level) {
        this.level = level;
        this.levelEl.textContent = level;
        this.levelEl.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.levelEl.style.transform = 'scale(1)';
        }, 200);
    }

    /**
     * 分数动画
     */
    animateScore(element, targetScore) {
        const currentScore = parseInt(element.textContent) || 0;
        const diff = targetScore - currentScore;
        const steps = Math.abs(diff);
        const increment = diff / steps;
        
        let step = 0;
        const interval = setInterval(() => {
            step++;
            const newScore = currentScore + Math.round(increment * step);
            element.textContent = newScore;
            
            if (step >= steps) {
                clearInterval(interval);
                element.textContent = targetScore;
            }
        }, 20);
    }

    /**
     * 重置显示
     */
    reset() {
        this.score = 0;
        this.level = 1;
        this.currentScoreEl.textContent = '0';
        this.levelEl.textContent = '1';
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScoreBoard;
}
