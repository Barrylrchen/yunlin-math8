/* ==========================================================================
   ch4_3.js — 4-3 一元二次方程式的應用（雲林在地情境 ＋ 視覺化平移 ＋ 合理性蓋章）
   對齊 115 南一版 數學二上 4-3
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};
  window.MathApp.units = window.MathApp.units || {};

  const M = () => window.MathApp.math;
  let activeTab = 'sec1';

  const TABS = [
    { id: 'sec1', num: '1', label: '西螺農地開路（平移圖解）' },
    { id: 'sec2', num: '2', label: '古坑咖啡禮盒（定價問題）' },
    { id: 'sec3', num: '3', label: '北港禮盒摺疊 ＆ 校慶比賽' }
  ];

  function mount(root) {
    renderShell(root);
  }

  function renderShell(root) {
    const tabsHtml = TABS.map(
      (t) => `
      <button type="button" class="subtab-btn ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">
        <span class="subtab-num">${t.num}</span>
        <span>${t.label}</span>
      </button>
    `
    ).join('');

    root.innerHTML = `
      <div class="teacher-banner">
        <span class="teacher-banner-text">📽️ 老師投影模式：可先操作「平移合併」動畫讓全班秒懂列式，最後帶學生一起把不合題意的根蓋上「不合」印章。</span>
      </div>

      <div class="unit-topbar">
        <div class="unit-title-group">
          <button type="button" class="btn btn-outline btn-sm" id="btn-back-home">← 回章節首頁</button>
          <span class="unit-code">4-3</span>
          <h1>一元二次方程式的應用</h1>
        </div>
      </div>

      <nav class="subtabs" aria-label="4-3 應用主題切換">${tabsHtml}</nav>
      <div id="ch4-3-content"></div>
    `;

    root.querySelector('#btn-back-home').addEventListener('click', () => {
      window.MathApp.navigate('home');
    });

    root.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', function () {
        activeTab = btn.dataset.tab;
        window.MathApp.keyboard.close();
        if (window.MathApp.annotator) window.MathApp.annotator.clearAll();
        renderShell(root);
      });
    });

    const contentEl = root.querySelector('#ch4-3-content');
    if (activeTab === 'sec1') renderSec1(contentEl);
    else if (activeTab === 'sec2') renderSec2(contentEl);
    else if (activeTab === 'sec3') renderSec3(contentEl);
  }

  /* ========================================================================
     應用 1：西螺高麗菜園開闢十字步道（互動平移 SVG ＋ 求解 ＋ 合理性蓋章）
     ======================================================================== */
  function renderSec1(el) {
    el.innerHTML = `
      <div class="card" id="c43-farm-lab"></div>
      <div id="c43-farm-ex"></div>
      <div class="card" id="c43-farm-stamp"></div>
    `;

    mountFarmLab(el.querySelector('#c43-farm-lab'));

    const { v, sup } = M();

    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c43-farm-ex'), {
      id: 'ch4_3_farm_ex',
      badgeText: '🥬 雲林西螺情境',
      badgeClass: 'badge-local',
      yunlin: true,
      title: '步驟求解：長 20m、寬 14m 菜園開路後，剩餘種菜面積為 160 m²',
      problemHtml: `<span class="math-expr lg">(20 − ${v()})(14 − ${v()}) = 160</span>`,
      steps: [
        {
          title: '步驟 1：展開並移項整理成標準式 = 0',
          renderBody: () => `
            <span class="math-expr">280 − 34${v()} + ${sup(v(), 2)} = 160  ⇒  ${sup(v(), 2)} − 34${v()} +</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
            <span class="math-expr">= 0</span>
          `,
          fields: { c: { accept: ['120'], answerDisplay: '120' } },
          hints: ['把右邊的 160 移到左邊相減。', '280 − 160 = 120。', '空格填 120。']
        },
        {
          title: '步驟 2：十字交乘因式分解（哪兩個負數相乘 120、相加 −34？）',
          renderBody: () => `
            <span class="math-expr">(${v()} −</span>
            <input class="math-input sm" data-field="a" placeholder="?" />
            <span class="math-expr">)(${v()} −</span>
            <input class="math-input sm" data-field="b" placeholder="?" />
            <span class="math-expr">) = 0</span>
          `,
          fields: {
            a: { accept: ['4', '30'], answerDisplay: '4' },
            b: { accept: ['30', '4'], answerDisplay: '30' }
          },
          hints: ['試試 4 × 30 = 120！', '4 + 30 = 34，符合 −34x！', '兩格分別填入 4 與 30。'],
          successText: '解出兩個數學根：x = 4 或 x = 30！快到下方「合理性蓋章」決定最終答案！'
        }
      ]
    });

    // 合理性蓋章關卡
    mountStampCard(el.querySelector('#c43-farm-stamp'), {
      id: 'ch4_3_farm_stamp',
      title: '合理性蓋章關卡：算出 x = 4 或 x = 30，哪一個要蓋上「不合」印章？',
      prompt: '請點擊你認為「不合題意」的解，幫它蓋上紅色不合印章！（菜園原本長 20 公尺、寬 14 公尺）',
      options: [
        { val: 'x = 4 公尺', desc: '剩餘菜園長 16m、寬 10m，面積 160 m²', isReject: false },
        { val: 'x = 30 公尺', desc: '路寬 30 公尺竟然比整塊菜園（寬 14m）還寬！', isReject: true }
      ],
      okMsg: '✅ 沒錯！路寬 30 公尺超過菜園原本的寬度 14 公尺，顯然不合題意！所以正確步道寬度為 4 公尺！'
    });
  }

  /** 西螺農地開路平移 SVG 實驗室 */
  function mountFarmLab(card) {
    let roadW = 4;
    let merged = false;

    function render() {
      const scale = 15; // 1m = 15px
      const W = 20 * scale; // 300
      const H = 14 * scale; // 210
      const rPx = roadW * scale;
      const ox = 36, oy = 32;

      const remW = W - rPx;
      const remH = H - rPx;
      const remArea = (20 - roadW) * (14 - roadW);

      let farmSvg = '';
      if (!merged) {
        // 十字步道把菜園分成四塊
        const leftW = Math.round(remW * 0.45);
        const rightW = remW - leftW;
        const topH = Math.round(remH * 0.45);
        const botH = remH - topH;

        farmSvg = `
          <!-- 泥土步道底色 -->
          <rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="6" fill="#e7d7b9" stroke="#a68a5b" stroke-width="2" />
          <!-- 四塊高麗菜園 -->
          <rect x="${ox}" y="${oy}" width="${leftW}" height="${topH}" fill="#4ade80" stroke="#15803d" stroke-width="1.5" />
          <rect x="${ox + leftW + rPx}" y="${oy}" width="${rightW}" height="${topH}" fill="#4ade80" stroke="#15803d" stroke-width="1.5" />
          <rect x="${ox}" y="${oy + topH + rPx}" width="${leftW}" height="${botH}" fill="#4ade80" stroke="#15803d" stroke-width="1.5" />
          <rect x="${ox + leftW + rPx}" y="${oy + topH + rPx}" width="${rightW}" height="${botH}" fill="#4ade80" stroke="#15803d" stroke-width="1.5" />
          <text x="${ox + leftW + rPx / 2}" y="${oy + topH + rPx / 2 + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#78350f">路寬 x=${roadW}m</text>
        `;
      } else {
        // 平移合併成一大塊長方形！
        farmSvg = `
          <!-- 步道全部推到右邊與下面 -->
          <rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="6" fill="#e7d7b9" stroke="#a68a5b" stroke-width="2" />
          <!-- 合併後的完整綠色菜園 -->
          <rect x="${ox}" y="${oy}" width="${remW}" height="${remH}" rx="4" fill="#22c55e" stroke="#14532d" stroke-width="2.5" />
          <text x="${ox + remW / 2}" y="${oy + remH / 2 - 4}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">合併後菜園</text>
          <text x="${ox + remW / 2}" y="${oy + remH / 2 + 18}" text-anchor="middle" font-size="14" font-weight="800" fill="#fef08a">(20 − ${roadW}) × (14 − ${roadW}) = ${remArea} m²</text>
          <text x="${ox + remW + rPx / 2}" y="${oy + remH / 2 + 5}" text-anchor="middle" font-size="12" font-weight="800" fill="#78350f">x</text>
          <text x="${ox + remW / 2}" y="${oy + remH + rPx / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#78350f">x</text>
        `;
      }

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">🚜 西螺高麗菜園開路平移實驗</span>
            <h3 class="card-title">十字步道切開四塊地怎麼算？按一下「平移合併」就秒懂！</h3>
          </div>
          <button type="button" class="btn btn-accent btn-sm" id="farm-merge-btn">
            ${merged ? '↩️ 還原十字步道' : '✨ 一鍵平移合併農地！'}
          </button>
        </div>

        <div class="geo-lab">
          <div class="geo-stage">
            <svg class="geo-svg" viewBox="0 0 ${W + 64} ${H + 56}">
              ${farmSvg}
              <text x="${ox + W / 2}" y="${oy - 10}" text-anchor="middle" font-size="14" font-weight="800" fill="#1f2a2e">全長 20 公尺</text>
              <text x="${ox - 16}" y="${oy + H / 2}" text-anchor="middle" font-size="14" font-weight="800" fill="#1f2a2e" transform="rotate(-90 ${ox - 16} ${oy + H / 2})">全寬 14 公尺</text>
            </svg>
          </div>

          <div class="geo-panel">
            <div class="geo-slider-row">
              <label for="farm-slider" style="font-weight:800;">試拉路寬 <span class="hl-a">x = ${roadW} 公尺</span></label>
              <input id="farm-slider" type="range" min="1" max="6" step="1" value="${roadW}" />
            </div>

            <div class="geo-formula-banner">
              剩餘種菜面積 ＝ (20 − ${roadW})(14 − ${roadW}) ＝ <strong style="color:${remArea === 160 ? 'var(--success)' : 'var(--primary)'};">${remArea} m²</strong>
              ${remArea === 160 ? ' 🎯 剛好 160 m²！' : ''}
            </div>

            <p style="margin:0; font-size:0.92rem; color:var(--ink-muted);">
              💡 <strong>課本解題大絕招</strong>：把十字步道往右邊和下面推齊，剩下的四塊農地就會自動拼成一個長為 <strong>(20 − x)</strong>、寬為 <strong>(14 − x)</strong> 的完整長方形！
            </p>
          </div>
        </div>
      `;

      card.querySelector('#farm-slider').addEventListener('input', (e) => {
        roadW = Number(e.target.value);
        render();
      });

      card.querySelector('#farm-merge-btn').addEventListener('click', () => {
        merged = !merged;
        render();
      });
    }

    render();
  }

  /* ========================================================================
     應用 2：古坑咖啡禮盒定價與銷量
     ======================================================================== */
  function renderSec2(el) {
    el.innerHTML = `
      <div id="c43-coffee-ex"></div>
      <div class="card" id="c43-coffee-stamp"></div>
    `;

    const { v, sup } = M();

    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c43-coffee-ex'), {
      id: 'ch4_3_coffee_ex',
      badgeText: '☕ 雲林古坑情境',
      badgeClass: 'badge-local',
      yunlin: true,
      title: '例題：古坑手沖咖啡禮盒降價促銷',
      context: '古坑咖啡莊園每盒禮盒原價 400 元，每天可賣 30 盒。若每降價 20 元，每天就多賣 5 盒。設降價 x 次（降價 20x 元、多賣 5x 盒），希望單日總收入達到 16000 元，請問應降價幾次？',
      problemHtml: `<span class="math-expr lg">(400 − 20${v()})(30 + 5${v()}) = 16000</span>`,
      steps: [
        {
          title: '步驟 1：提出公因數 20 與 5（兩邊同除以 100 讓數字變小！）',
          renderBody: () => `
            <span class="math-expr">(20 − ${v()})(6 + ${v()}) =</span>
            <input class="math-input sm" data-field="rhs" placeholder="?" />
          `,
          fields: { rhs: { accept: ['160'], answerDisplay: '160' } },
          hints: ['把 16000 除以 100（去掉兩個 0）。', '16000 ÷ 100 = 160。', '空格填 160。']
        },
        {
          title: '步驟 2：展開移項整理成標準式',
          renderBody: () => `
            <span class="math-expr">120 + 14${v()} − ${sup(v(), 2)} = 160  ⇒  ${sup(v(), 2)} − 14${v()} +</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
            <span class="math-expr">= 0</span>
          `,
          fields: { c: { accept: ['40'], answerDisplay: '40' } },
          hints: ['160 − 120 = 40。', '整理成 x² − 14x + 40 = 0。', '空格填 40。']
        },
        {
          title: '步驟 3：十字交乘求解（小的先填、大的後填）',
          renderBody: () => `
            <span class="math-expr">(${v()} − 4)(${v()} − 10) = 0  ⇒  ${v()} =</span>
            <input class="math-input sm" data-field="r1" placeholder="?" />
            <span>或</span>
            <input class="math-input sm" data-field="r2" placeholder="?" />
          `,
          fields: {
            r1: { accept: ['4'], answerDisplay: '4' },
            r2: { accept: ['10'], answerDisplay: '10' }
          },
          hints: ['4 × 10 = 40 且 4 + 10 = 14。', 'x = 4 或 10。', '分別填 4 與 10。']
        }
      ]
    });

    mountStampCard(el.querySelector('#c43-coffee-stamp'), {
      id: 'ch4_3_coffee_stamp',
      title: '合理性蓋章關卡：老闆堅持「每盒售價不能低於成本 250 元」！',
      prompt: '算出降價次數 x = 4 或 x = 10，請點擊「不合老闆規定」的方案蓋上不合印章：',
      options: [
        { val: 'x = 4（定價 320 元）', desc: '售價 400 − 80 = 320 元（高於成本），賣 50 盒賺 16000 元', isReject: false },
        { val: 'x = 10（定價 200 元）', desc: '售價 400 − 200 = 200 元，低於成本 250 元會虧本！', isReject: true }
      ],
      okMsg: '✅ 精準判斷！x = 10 會讓售價跌破成本，所以應選擇降價 4 次，每盒定價 320 元！'
    });
  }

  /* ========================================================================
     應用 3：北港伴手禮紙盒摺疊 ＆ 雲林校慶班際拔河賽
     ======================================================================== */
  function renderSec3(el) {
    el.innerHTML = `
      <div id="c43-box-ex"></div>
      <div id="c43-game-ex"></div>
    `;

    const { v, sup, frac } = M();

    // 北港大餅紙盒
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c43-box-ex'), {
      id: 'ch4_3_box_ex',
      badgeText: '🥮 雲林北港情境',
      badgeClass: 'badge-local',
      yunlin: true,
      title: '例題 1：北港伴手禮無蓋紙盒製作',
      context: '一張長 24 公分、寬 18 公分的長方形厚紙板，四個角各剪去邊長 x 公分的正方形後折成無蓋紙盒，已知盒底面積為 160 平方公分，求剪去的正方形邊長 x！',
      problemHtml: `<span class="math-expr lg">(24 − 2${v()})(18 − 2${v()}) = 160</span>`,
      steps: [
        {
          title: '步驟 1：兩邊同除以 4 化簡係數',
          renderBody: () => `
            <span class="math-expr">(12 − ${v()})(9 − ${v()}) =</span>
            <input class="math-input sm" data-field="rhs" placeholder="?" />
          `,
          fields: { rhs: { accept: ['40'], answerDisplay: '40' } },
          hints: ['兩個括號各提出 2，2 × 2 = 4，所以兩邊同除以 4。', '160 ÷ 4 = 40。', '空格填 40。']
        },
        {
          title: '步驟 2：展開並整理成標準式',
          renderBody: () => `
            <span class="math-expr">108 − 21${v()} + ${sup(v(), 2)} = 40  ⇒  ${sup(v(), 2)} − 21${v()} +</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
            <span class="math-expr">= 0</span>
          `,
          fields: { c: { accept: ['68'], answerDisplay: '68' } },
          hints: ['108 − 40 = 68。', '整理成 x² − 21x + 68 = 0。', '空格填 68。']
        },
        {
          title: '步驟 3：因式分解 (x − 4)(x − 17) = 0，選出合理的邊長 x',
          renderBody: () => `
            <span class="math-expr">${v()} = 4 或 17（因為寬度 18 − 2x 必須大於 0），故剪去邊長 x =</span>
            <input class="math-input sm" data-field="ans" placeholder="?" />
            <span>公分</span>
          `,
          fields: {
            ans: {
              accept: ['4'],
              answerDisplay: '4',
              diagnose: (val) => (val === '17' ? '若剪去 17 公分，兩邊共剪掉 34 公分，比原本紙板寬度 18 公分還大喔！' : null)
            }
          },
          hints: ['18 − 2(17) = −16 不可能。', '18 − 2(4) = 10 公分合理！', '答案是 4。']
        }
      ]
    });

    // 雲林校慶班際拔河賽
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c43-game-ex'), {
      id: 'ch4_3_game_ex',
      badgeText: '🏆 校園活動情境',
      badgeClass: 'badge-example',
      title: '例題 2：八年級校慶班際拔河單循環賽',
      context: '校慶舉辦八年級班際拔河賽，規定「每兩個班級都要比賽一場」，全部共比了 28 場。若八年級共有 x 個班，請問 x 是多少？',
      problemHtml: `<span class="math-expr lg">${frac(`${v()}(${v()} − 1)`, 2)} = 28</span>`,
      steps: [
        {
          title: '步驟 1：兩邊同乘以 2 並移項歸零',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} − ${v()} −</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
            <span class="math-expr">= 0</span>
          `,
          fields: { c: { accept: ['56'], answerDisplay: '56' } },
          hints: ['28 × 2 = 56。', '把 56 移到等號左邊變 −56。', '空格填 56。']
        },
        {
          title: '步驟 2：十字交乘 (x − 8)(x + 7) = 0，選出正確班級數',
          renderBody: () => `
            <span class="math-expr">${v()} = 8 或 −7（班級數必為正整數），故共有</span>
            <input class="math-input sm" data-field="ans" placeholder="?" />
            <span>個班</span>
          `,
          fields: { ans: { accept: ['8'], answerDisplay: '8' } },
          hints: ['班級數不能是負數，剔除 −7。', '共有 8 個班！', '填入 8。']
        }
      ],
      completeHtml: '驗算：8 個班每班跟其他 7 班比，共 8 × 7 ÷ 2 = 28 場，完全正確！'
    });
  }

  /** 通用「合理性蓋章」互動卡片 */
  function mountStampCard(card, cfg) {
    let pickedIdx = null;
    let solved = false;

    function render() {
      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-example">🛑 合理性檢驗</span>
            <h3 class="card-title">${cfg.title}</h3>
          </div>
          ${solved ? `<span class="status-badge ready">⭐ 已完成檢驗</span>` : ''}
        </div>
        <p style="margin:0 0 8px;">${cfg.prompt}</p>
        <div class="stamp-grid">
          ${cfg.options
            .map((opt, idx) => {
              const isPicked = pickedIdx === idx;
              const cls = solved ? (opt.isReject ? 'rejected' : 'kept') : '';
              return `
                <div class="stamp-card ${cls}" data-stamp-idx="${idx}">
                  <div style="font-size:1.18rem; font-weight:900;">${opt.val}</div>
                  <div style="font-size:0.86rem; color:var(--ink-muted); margin-top:4px;">${opt.desc}</div>
                  ${
                    solved
                      ? opt.isReject
                        ? `<div class="stamp-mark reject">❌ 不合題意（已剔除）</div>`
                        : `<div class="stamp-mark keep">✅ 正確解答</div>`
                      : isPicked
                      ? `<div class="stamp-mark keep">這一個其實合理喔！點另一個試試</div>`
                      : `<div style="margin-top:8px; font-size:0.82rem; color:var(--primary); font-weight:700;">👆 點擊蓋上「不合」印章</div>`
                  }
                </div>
              `;
            })
            .join('')}
        </div>
        ${solved ? `<div class="step-feedback ok show" style="margin-top:12px;">${cfg.okMsg}</div>` : ''}
      `;

      card.querySelectorAll('[data-stamp-idx]').forEach((el) => {
        el.addEventListener('click', () => {
          if (solved) return;
          const idx = Number(el.dataset.stampIdx);
          pickedIdx = idx;
          if (cfg.options[idx].isReject) {
            solved = true;
            window.MathApp.progress.markDone(cfg.id);
          }
          render();
        });
      });
    }

    render();
  }

  window.MathApp.units.ch4_3 = { mount };
})();
