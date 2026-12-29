/* ==========================================================================
   app.js — 主控程式：首頁章節導覽、雙模式切換、本機進度紀錄、單元路由
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  const STORAGE_KEY = 'yunlin_math8_progress_v1';
  let currentRoute = 'home';
  let currentFontSize = 19; // 老師投影模式基準字體

  /* 本機學習進度管理 */
  const progress = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : { doneIds: [] };
      } catch (e) {
        return { doneIds: [] };
      }
    },
    save(data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        // 離線隱私模式忽略錯誤
      }
    },
    isDone(id) {
      return this.load().doneIds.includes(id);
    },
    markDone(id) {
      const data = this.load();
      const isNew = !data.doneIds.includes(id);
      if (isNew) {
        data.doneIds.push(id);
        this.save(data);
        updateStarsUI();
      }
      if (window.MathApp.celebrate) {
        window.MathApp.celebrate.problemVictory(isNew, data.doneIds.length);
      } else if (isNew) {
        showToast('⭐ 獲得 1 顆運算之星！', 'success');
      }
    },
    count() {
      return this.load().doneIds.length;
    }
  };

  function updateStarsUI() {
    const el = document.getElementById('global-stars');
    if (el) el.textContent = progress.count();
  }

  function showToast(msg, type) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `toast ${type || ''}`;
    div.textContent = msg;
    box.appendChild(div);
    setTimeout(() => {
      div.remove();
    }, 2600);
  }

  /* 雙模式切換（學生練習 / 老師投影） */
  function setMode(mode) {
    document.body.setAttribute('data-mode', mode);
    document.getElementById('btn-mode-student').classList.toggle('active', mode === 'student');
    document.getElementById('btn-mode-teacher').classList.toggle('active', mode === 'teacher');

    if (mode === 'teacher') {
      document.documentElement.style.setProperty('--base-font-size', `${currentFontSize}px`);
      showToast('已切換為「老師投影模式」：字體放大，支援逐行揭曉');
    } else {
      document.documentElement.style.setProperty('--base-font-size', '16px');
      showToast('已切換為「學生練習模式」：開啟互動檢核與提示');
    }
  }

  /* 首頁畫面 */
  function renderHome(root) {
    root.innerHTML = `
      <div class="teacher-banner">
        <span class="teacher-banner-text">📽️ 老師投影模式啟用中：可直接點擊下方單元，上課時逐行展開算式並搭配右上角 A+ / A- 調整字體。</span>
      </div>

      <section class="hero-card">
        <span class="hero-eyebrow">115 學年度 南一版 二上數學 × 雲林縣偏鄉互動教材</span>
        <h1>跟著課本一步一步算，數學不再只用「看」的！</h1>
        <p>專為八年級同學打造的互動式數學教室：結合「動態示範 → 步驟式例題 → 在地情境挑戰」，每一行都能親手參與運算，算錯立刻提醒原因，平板與教室投影都能順暢操作。</p>
        <div class="hero-features">
          <span class="hero-chip">🧩 幾何拼圖看懂配方法</span>
          <span class="hero-chip">🚦 判別式紅綠燈防呆</span>
          <span class="hero-chip">🍊 融入雲林在地生活情境</span>
          <span class="hero-chip">📱 內建平板數學小鍵盤</span>
        </div>
      </section>

      <section class="chapter-section">
        <div class="chapter-header">
          <span class="chapter-tag">第 4 章</span>
          <h2>一元二次方程式</h2>
        </div>
        <div class="unit-grid">
          <article class="unit-card ready" data-open-unit="ch4_1">
            <div>
              <div class="unit-card-top">
                <span class="unit-code">4-1</span>
                <span class="status-badge ready">★ 已上線</span>
              </div>
              <h3>因式分解法解一元二次方程式</h3>
              <p>代回驗算機、提公因式與乘法公式、互動「十字交乘配對盤」與先歸零移項分解，打通解方程式第一步！</p>
              <div class="unit-highlights">
                <span>代回驗算機</span><span>十字交乘配對盤</span><span>移項歸零防呆</span>
              </div>
            </div>
            <div class="unit-card-footer">
              <span style="color:var(--primary);">進入 4 個互動觀念 →</span>
            </div>
          </article>

          <article class="unit-card ready" data-open-unit="ch4_2">
            <div>
              <div class="unit-card-top">
                <span class="unit-code">4-2</span>
                <span class="status-badge ready">★ 已上線</span>
              </div>
              <h3>配方法與一元二次方程式的公式解</h3>
              <p>從 x²=a 出發，透過「幾何拼圖」親手補出完全平方式，再用「判別式紅綠燈」與公式解組裝工廠輕鬆破關！</p>
              <div class="unit-highlights">
                <span>幾何拼圖配方法</span><span>步驟式例題</span><span>判別式紅綠燈</span><span>根號近似計算機</span>
              </div>
            </div>
            <div class="unit-card-footer">
              <span style="color:var(--primary);">進入 4 個互動觀念 →</span>
            </div>
          </article>

          <article class="unit-card ready" data-open-unit="ch4_3">
            <div>
              <div class="unit-card-top">
                <span class="unit-code">4-3</span>
                <span class="status-badge ready">★ 已上線</span>
              </div>
              <h3>一元二次方程式的應用</h3>
              <p>西螺高麗菜園開路「平移合併」互動圖解、古坑咖啡禮盒定價、北港禮盒摺疊，加上「合理性蓋章」關卡！</p>
              <div class="unit-highlights">
                <span>農地開路平移</span><span>雲林在地題</span><span>合理性蓋章</span>
              </div>
            </div>
            <div class="unit-card-footer">
              <span style="color:var(--primary);">進入 3 個在地應用 →</span>
            </div>
          </article>
        </div>
      </section>

      <section class="chapter-section">
        <div class="chapter-header">
          <span class="chapter-tag">第 5 章</span>
          <h2>統計資料處理與圖表</h2>
        </div>
        <div class="unit-grid">
          <article class="unit-card ready" data-open-unit="ch5_1">
            <div>
              <div class="unit-card-top">
                <span class="unit-code">5-1</span>
                <span class="status-badge ready">★ 已上線</span>
              </div>
              <h3>相對與累積次數分配圖表</h3>
              <p>斗六文旦重量表格↔折線圖即時連動、累積水桶動畫、雲林縣運立定跳遠判讀探照燈與會考迷思破解！</p>
              <div class="unit-highlights">
                <span>表格↔折線圖連動</span><span>累積水桶</span><span>判讀探照燈</span><span>雙班比較迷思</span>
              </div>
            </div>
            <div class="unit-card-footer">
              <span style="color:var(--primary);">進入 4 個互動觀念 →</span>
            </div>
          </article>
        </div>
      </section>
      <section class="chapter-section">
        <div class="chapter-header">
          <span class="chapter-tag" style="background:var(--accent);">驗收</span>
          <h2>隨堂小考測驗中心</h2>
        </div>
        <article class="quiz-hero-card" data-open-unit="quiz">
          <div>
            <span class="status-badge ready" style="background:#fef3c7; color:#b45309; border:1px solid #f59e0b;">★ 新功能已上線｜22 題精選題庫</span>
            <h3>🎯 第四、五章隨堂小考測驗模式</h3>
            <p>可自由選擇單一單元或綜合段考模擬（5 / 8 / 10 題），內建計時碼錶、iPad 手寫計算紙、自動批改詳解、<strong>錯題重練</strong>與<strong>成績單 PNG 下載</strong>！</p>
            <div class="unit-highlights" style="margin-top:10px;">
              <span style="background:rgba(255,255,255,0.75);">自選範圍與題數</span>
              <span style="background:rgba(255,255,255,0.75);">計時挑戰</span>
              <span style="background:rgba(255,255,255,0.75);">只重練錯題</span>
              <span style="background:rgba(255,255,255,0.75);">成績單存圖</span>
            </div>
          </div>
          <button type="button" class="btn btn-accent">開始小考測驗 →</button>
        </article>
      </section>
    `;

    root.querySelectorAll('[data-open-unit]').forEach((card) => {
      card.addEventListener('click', function () {
        navigate(card.dataset.openUnit);
      });
    });
  }

  function navigate(route) {
    currentRoute = route;
    window.MathApp.keyboard.close();
    if (window.MathApp.units && window.MathApp.units.quiz && window.MathApp.units.quiz.cleanup) {
      window.MathApp.units.quiz.cleanup();
    }
    if (window.MathApp.annotator) {
      window.MathApp.annotator.clearAll();
    }
    const root = document.getElementById('app-root');
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (route === 'home') {
      renderHome(root);
    } else if (route === 'ch4_1' && window.MathApp.units && window.MathApp.units.ch4_1) {
      window.MathApp.units.ch4_1.mount(root);
    } else if (route === 'ch4_2' && window.MathApp.units && window.MathApp.units.ch4_2) {
      window.MathApp.units.ch4_2.mount(root);
    } else if (route === 'ch4_3' && window.MathApp.units && window.MathApp.units.ch4_3) {
      window.MathApp.units.ch4_3.mount(root);
    } else if (route === 'ch5_1' && window.MathApp.units && window.MathApp.units.ch5_1) {
      window.MathApp.units.ch5_1.mount(root);
    } else if (route === 'quiz' && window.MathApp.units && window.MathApp.units.quiz) {
      window.MathApp.units.quiz.mount(root);
    } else {
      renderHome(root);
    }
  }

  function init() {
    window.MathApp.keyboard.init();
    if (window.MathApp.annotator) {
      window.MathApp.annotator.init();
    }
    if (window.MathApp.celebrate) {
      window.MathApp.celebrate.init();
    }
    updateStarsUI();

    document.getElementById('btn-home').addEventListener('click', () => navigate('home'));
    document.getElementById('btn-quiz').addEventListener('click', () => navigate('quiz'));
    document.getElementById('btn-mode-student').addEventListener('click', () => setMode('student'));
    document.getElementById('btn-mode-teacher').addEventListener('click', () => setMode('teacher'));

    document.getElementById('btn-font-up').addEventListener('click', () => {
      currentFontSize = Math.min(25, currentFontSize + 2);
      document.documentElement.style.setProperty('--base-font-size', `${currentFontSize}px`);
    });
    document.getElementById('btn-font-down').addEventListener('click', () => {
      currentFontSize = Math.max(15, currentFontSize - 2);
      document.documentElement.style.setProperty('--base-font-size', `${currentFontSize}px`);
    });

    navigate('home');
  }

  window.MathApp.progress = progress;
  window.MathApp.showToast = showToast;
  window.MathApp.navigate = navigate;

  document.addEventListener('DOMContentLoaded', init);
})();
