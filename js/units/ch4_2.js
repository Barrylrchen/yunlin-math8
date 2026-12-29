/* ==========================================================================
   ch4_2.js — 4-2 配方法與一元二次方程式的公式解（Phase 1 高完成度原型）
   對齊 115 南一版 數學二上 P.170–184 與習作 P.53–56
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};
  window.MathApp.units = window.MathApp.units || {};

  const M = () => window.MathApp.math;

  let activeTab = 'sec1';

  const TABS = [
    { id: 'sec1', num: '1', label: 'x² = a 平方根求解' },
    { id: 'sec2', num: '2', label: '幾何拼圖配完全平方式' },
    { id: 'sec3', num: '3', label: '配方法解方程式' },
    { id: 'sec4', num: '4', label: '判別式與公式解工廠' }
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
        <span class="teacher-banner-text">📽️ 老師投影模式：可點擊「下一步」逐行示範，或在例題中點「老師揭曉這一步」帶領全班討論。</span>
      </div>

      <div class="unit-topbar">
        <div class="unit-title-group">
          <button type="button" class="btn btn-outline btn-sm" id="btn-back-home">← 回章節首頁</button>
          <span class="unit-code">4-2</span>
          <h1>配方法與一元二次方程式的公式解</h1>
        </div>
      </div>

      <nav class="subtabs" aria-label="4-2 觀念切換">${tabsHtml}</nav>

      <div id="ch4-2-content"></div>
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

    const contentEl = root.querySelector('#ch4-2-content');
    if (activeTab === 'sec1') renderSec1(contentEl);
    else if (activeTab === 'sec2') renderSec2(contentEl);
    else if (activeTab === 'sec3') renderSec3(contentEl);
    else if (activeTab === 'sec4') renderSec4(contentEl);
  }

  /* ========================================================================
     觀念 1：x² = a 與平方根求解（對應南一 P.170–172、習作 P.53）
     ======================================================================== */
  function renderSec1(el) {
    el.innerHTML = `
      <div id="s1-demo"></div>
      <div id="s1-ex1"></div>
      <div id="s1-ex2"></div>
    `;

    const { v, sup, sqrt, frac } = M();

    // 互動示範
    window.MathApp.stepEngine.mountDemo(el.querySelector('#s1-demo'), {
      title: '利用平方根概念解 (x − 3)² = 5',
      problemHtml: `<span class="math-expr lg">(${v()} − 3)<sup class="math-sup">2</sup> = 5</span>`,
      steps: [
        {
          title: '觀察式子結構',
          tag: '核心觀念',
          html: `把 <span class="math-expr">(${v()} − 3)</span> 看成一個整體，題目就是「某個數的平方等於 5」。`,
          note: '若 A² = a（a ≥ 0），則 A = ±√a，千萬別忘記有正、負兩個平方根！'
        },
        {
          title: '兩邊同時開平方根',
          actionLabel: '兩邊開根號（記得 ±）',
          html: `<span class="math-expr lg">${v()} − 3 = <span class="hl-neg">±</span>${sqrt('5')}</span>`,
          note: '因為 (+√5)² = 5 且 (−√5)² = 5，所以右邊一定要寫上 ±！'
        },
        {
          title: '移項求出 x',
          actionLabel: '把 −3 移到右邊變 +3',
          html: `<span class="math-expr lg">${v()} = 3 ± ${sqrt('5')}</span>（也就是 ${v()} = 3 + ${sqrt('5')} 或 3 − ${sqrt('5')}）`
        }
      ]
    });

    // 互動例題 1：(x + 3)² = 7
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s1-ex1'), {
      id: 'ch4_2_s1_ex1',
      title: '例題 1：解一元二次方程式 (x + 3)² = 7',
      problemHtml: `<span class="math-expr lg">(${v()} + 3)<sup class="math-sup">2</sup> = 7</span>`,
      steps: [
        {
          title: '步驟 1：兩邊開平方根',
          renderBody: () => `
            <span class="math-expr">${v()} + 3 =</span>
            <input class="math-input" data-field="rhs" placeholder="例: ±√7" />
          `,
          fields: {
            rhs: {
              accept: ['±√7'],
              answerDisplay: '±√7',
              diagnose: (val) => {
                if (val === '√7' || val === '7') return '差一點點！開平方根時會有正、負兩個值，記得點小鍵盤的「±」喔！';
                if (val === '±7') return '右邊是 7 開平方根，記得加上根號「√」喔！';
                return null;
              }
            }
          },
          hints: [
            '某數的平方等於 7，這個數就是 7 的平方根。',
            '開平方根時要同時寫出正負號 ± 與根號 √。',
            '請在空格中輸入：±√7'
          ],
          successText: '太好了！沒忘記 ± 號！'
        },
        {
          title: '步驟 2：把 +3 移到等號右邊',
          renderBody: () => `
            <span class="math-expr">${v()} =</span>
            <input class="math-input sm" data-field="shift" placeholder="?" />
            <span class="math-expr">± ${sqrt('7')}</span>
          `,
          fields: {
            shift: {
              accept: ['-3'],
              answerDisplay: '-3',
              diagnose: (val) => {
                if (val === '3') return '小心！+3 移項跨越等號時要變號成 −3 喔！';
                return null;
              }
            }
          },
          hints: [
            '把左邊的 +3 移到等號右邊，加號要變成減號。',
            '原本是 x + 3 = ±√7，兩邊同時減 3。',
            '空格應填入：-3'
          ],
          successText: '答對了！兩根為 x = −3 + √7 或 −3 − √7。'
        }
      ]
    });

    // 互動例題 2：-2(5x - 2)² + 18 = 0（對齊習作 P.53 題 1②）
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s1-ex2'), {
      id: 'ch4_2_s1_ex2',
      title: '例題 2（進階）：解 −2(5x − 2)² + 18 = 0',
      context: '先把完全平方項單獨留在左邊，再動手開根號！',
      problemHtml: `<span class="math-expr lg">−2(5${v()} − 2)<sup class="math-sup">2</sup> + 18 = 0</span>`,
      steps: [
        {
          title: '步驟 1：移項並整理成 (5x − 2)² = 常數',
          renderBody: () => `
            <span class="math-expr">−2(5${v()} − 2)<sup class="math-sup">2</sup> = −18  ⇒  (5${v()} − 2)<sup class="math-sup">2</sup> =</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
          `,
          fields: {
            c: {
              accept: ['9'],
              answerDisplay: '9',
              diagnose: (val) => {
                if (val === '-9') return '注意負負得正！−18 ÷ (−2) = +9 喔！';
                return null;
              }
            }
          },
          hints: [
            '兩邊同時除以 −2。',
            '計算 (−18) ÷ (−2)，負負得正。',
            '空格應填入：9'
          ]
        },
        {
          title: '步驟 2：兩邊開平方根',
          renderBody: () => `
            <span class="math-expr">5${v()} − 2 =</span>
            <input class="math-input sm" data-field="sq" placeholder="±?" />
          `,
          fields: {
            sq: {
              accept: ['±3'],
              answerDisplay: '±3',
              diagnose: (val) => {
                if (val === '3') return '9 的平方根有正負兩個，記得加上 ± 喔！';
                if (val === '±√9') return '√9 可以直接化簡成整數 3 喔，試試看填 ±3！';
                return null;
              }
            }
          },
          hints: [
            '什麼數的平方等於 9？',
            '3² = 9 且 (−3)² = 9。',
            '空格應填入：±3'
          ]
        },
        {
          title: '步驟 3：分開解出兩個根',
          renderBody: () => `
            <div style="display:flex; flex-direction:column; gap:10px; width:100%;">
              <div>① 當 <span class="math-expr">5${v()} − 2 = +3</span> 時，5x = 5，得 <span class="math-expr">${v()} =</span> <input class="math-input sm" data-field="x1" placeholder="?" /></div>
              <div>② 當 <span class="math-expr">5${v()} − 2 = −3</span> 時，5x = −1，得 <span class="math-expr">${v()} =</span> <input class="math-input sm" data-field="x2" placeholder="分數" /></div>
            </div>
          `,
          fields: {
            x1: { accept: ['1'], answerDisplay: '1' },
            x2: {
              accept: ['-1/5', '-0.2'],
              answerDisplay: '-1/5',
              diagnose: (val) => {
                if (val === '1/5') return '小心正負號！−3 + 2 = −1，除以 5 是 −1/5 喔！';
                return null;
              }
            }
          },
          hints: [
            '兩邊同時加 2，再除以 5。',
            '第二個式子：5x = −3 + 2 = −1，所以 x = −1/5。',
            '兩格分別填入：1 與 -1/5'
          ],
          successText: `完整解出兩根：x = 1 或 x = −${frac(1, 5)}！`
        }
      ]
    });
  }

  /* ========================================================================
     觀念 2：幾何拼圖「配完全平方式」（對應南一 P.173–174、習作 P.53）
     ======================================================================== */
  function renderSec2(el) {
    el.innerHTML = `
      <div class="card" id="geo-lab-card"></div>
      <div id="s2-ex1"></div>
    `;

    mountGeoLab(el.querySelector('#geo-lab-card'));

    const { v, sup, frac } = M();

    // 互動例題：配完全平方式填空（對齊習作 P.53 題 2）
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s2-ex1'), {
      id: 'ch4_2_s2_ex1',
      title: '例題：配成完全平方式（整數與分數練習）',
      context: '口訣：「一次項係數除以 2，再平方！」試著完成這三個經典題型：',
      problemHtml: `<span class="math-expr">${sup(v(), 2)} ± m${v()} + (${frac('m', 2)})<sup class="math-sup">2</sup> = (${v()} ± ${frac('m', 2)})<sup class="math-sup">2</sup></span>`,
      steps: [
        {
          title: '第 1 小題（偶數係數）',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} + 16${v()} + (</span>
            <input class="math-input sm" data-field="a1" placeholder="?" />
            <span class="math-expr">)<sup class="math-sup">2</sup> = (${v()} +</span>
            <input class="math-input sm" data-field="a2" placeholder="?" />
            <span class="math-expr">)<sup class="math-sup">2</sup></span>
          `,
          fields: {
            a1: {
              accept: ['8'],
              answerDisplay: '8',
              diagnose: (val) => (val === '16' ? '要先把 16 切一半（除以 2）喔！' : val === '64' ? '括號外面已經有平方了，括號裡面只要填 16 的一半「8」就好！' : null)
            },
            a2: { accept: ['8'], answerDisplay: '8' }
          },
          hints: ['把一次項係數 16 除以 2。', '16 ÷ 2 = 8，括號外已有 ²。', '兩格都填 8。']
        },
        {
          title: '第 2 小題（奇數負係數：用分數表示！）',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} − 9${v()} + (</span>
            <input class="math-input sm" data-field="b1" placeholder="分數" />
            <span class="math-expr">)<sup class="math-sup">2</sup> = (${v()} −</span>
            <input class="math-input sm" data-field="b2" placeholder="分數" />
            <span class="math-expr">)<sup class="math-sup">2</sup></span>
          `,
          fields: {
            b1: { accept: ['9/2', '4.5'], answerDisplay: '9/2' },
            b2: { accept: ['9/2', '4.5'], answerDisplay: '9/2' }
          },
          hints: ['把 9 切一半，直接寫成分數最不容易算錯！', '9 的一半是 9/2（也可以寫 4.5）。', '兩格都填 9/2。']
        },
        {
          title: '第 3 小題（分數係數：2/5 的一半是多少？）',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} + ${frac(2, 5)}${v()} + (</span>
            <input class="math-input sm" data-field="c1" placeholder="分數" />
            <span class="math-expr">)<sup class="math-sup">2</sup> = (${v()} +</span>
            <input class="math-input sm" data-field="c2" placeholder="分數" />
            <span class="math-expr">)<sup class="math-sup">2</sup></span>
          `,
          fields: {
            c1: { accept: ['1/5', '0.2'], answerDisplay: '1/5' },
            c2: { accept: ['1/5', '0.2'], answerDisplay: '1/5' }
          },
          hints: ['分數除以 2，就是乘以 1/2。', '(2/5) × (1/2) 約分後等於 1/5。', '兩格都填 1/5。']
        }
      ]
    });
  }

  /** 幾何拼圖配方法實驗室（SVG 互動） */
  function mountGeoLab(card) {
    let bVal = 8; // 偶數 4, 6, 8, 10, 12
    let stage = 0; // 0: 初始長方形, 1: 切半貼上露出缺口, 2: 補齊完成
    let feedback = '';

    function render() {
      const half = bVal / 2;
      const sqArea = half * half;

      // SVG 座標計算
      const xSize = 150;
      const stripW = Math.min(82, 24 + half * 8);
      const totalB = stripW * 2;
      const ox = 28;
      const oy = 32;

      let svgContent = '';
      if (stage === 0) {
        svgContent = `
          <!-- x² 正方形 -->
          <rect x="${ox}" y="${oy}" width="${xSize}" height="${xSize}" rx="6" fill="#d7efe9" stroke="#1b7f6e" stroke-width="2.5" />
          <text x="${ox + xSize / 2}" y="${oy + xSize / 2 + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="#136053">x²</text>
          <text x="${ox + xSize / 2}" y="${oy - 10}" text-anchor="middle" font-size="15" font-weight="700" fill="#136053">x</text>
          <text x="${ox - 14}" y="${oy + xSize / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#136053">x</text>

          <!-- bx 長方形 -->
          <rect x="${ox + xSize + 8}" y="${oy}" width="${totalB}" height="${xSize}" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" />
          <line x1="${ox + xSize + 8 + stripW}" y1="${oy}" x2="${ox + xSize + 8 + stripW}" y2="${oy + xSize}" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4" />
          <text x="${ox + xSize + 8 + totalB / 2}" y="${oy + xSize / 2 + 8}" text-anchor="middle" font-size="21" font-weight="800" fill="#1d4ed8">${bVal}x</text>
          <text x="${ox + xSize + 8 + totalB / 2}" y="${oy - 10}" text-anchor="middle" font-size="15" font-weight="700" fill="#1d4ed8">${bVal}</text>
        `;
      } else {
        svgContent = `
          <!-- x² 正方形 -->
          <rect x="${ox}" y="${oy}" width="${xSize}" height="${xSize}" rx="6" fill="#d7efe9" stroke="#1b7f6e" stroke-width="2.5" />
          <text x="${ox + xSize / 2}" y="${oy + xSize / 2 + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="#136053">x²</text>
          <text x="${ox + xSize / 2}" y="${oy - 10}" text-anchor="middle" font-size="15" font-weight="700" fill="#136053">x</text>
          <text x="${ox - 14}" y="${oy + xSize / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#136053">x</text>

          <!-- 右側 (b/2)x -->
          <rect x="${ox + xSize + 4}" y="${oy}" width="${stripW}" height="${xSize}" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" />
          <text x="${ox + xSize + 4 + stripW / 2}" y="${oy + xSize / 2 + 7}" text-anchor="middle" font-size="18" font-weight="800" fill="#1d4ed8">${half}x</text>
          <text x="${ox + xSize + 4 + stripW / 2}" y="${oy - 10}" text-anchor="middle" font-size="15" font-weight="700" fill="#1d4ed8">${half}</text>

          <!-- 下側 (b/2)x -->
          <rect x="${ox}" y="${oy + xSize + 4}" width="${xSize}" height="${stripW}" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5" />
          <text x="${ox + xSize / 2}" y="${oy + xSize + 4 + stripW / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#1d4ed8">${half}x</text>
          <text x="${ox - 14}" y="${oy + xSize + 4 + stripW / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#1d4ed8">${half}</text>

          <!-- 右下角缺口 / 補齊方塊 -->
          ${
            stage === 1
              ? `
            <rect x="${ox + xSize + 4}" y="${oy + xSize + 4}" width="${stripW}" height="${stripW}" rx="6" fill="#fdecec" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 4" />
            <text x="${ox + xSize + 4 + stripW / 2}" y="${oy + xSize + 4 + stripW / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#dc2626">缺口 ?</text>
          `
              : `
            <rect x="${ox + xSize + 4}" y="${oy + xSize + 4}" width="${stripW}" height="${stripW}" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2.5" />
            <text x="${ox + xSize + 4 + stripW / 2}" y="${oy + xSize + 4 + stripW / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#b45309">${half}² = ${sqArea}</text>
          `
          }
        `;
      }

      const svgW = stage === 0 ? ox + xSize + 8 + totalB + 20 : ox + xSize + 4 + stripW + 24;
      const svgH = stage === 0 ? oy + xSize + 24 : oy + xSize + 4 + stripW + 24;

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">🧩 幾何拼圖實驗室</span>
            <h3 class="card-title">為什麼配方法要加「一半的平方」？親手拼一次就懂！</h3>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${stage > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="geo-prev">← 返回上一步</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" id="geo-reset">重設拼圖</button>
          </div>
        </div>

        <div class="geo-lab">
          <div class="geo-stage">
            <svg class="geo-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="配方法面積拼圖">
              ${svgContent}
            </svg>
          </div>

          <div class="geo-panel kb-scope">
            <div class="geo-slider-row">
              <label for="geo-b-slider" style="font-weight:800;">調整一次項係數 <span class="hl-b">b = ${bVal}</span></label>
              <input id="geo-b-slider" type="range" min="4" max="12" step="2" value="${bVal}" />
            </div>

            <div class="geo-formula-banner">
              ${
                stage === 0
                  ? `<span class="math-expr lg">x<sup class="math-sup">2</sup> + <span class="hl-b">${bVal}</span>x</span>`
                  : stage === 1
                  ? `<span class="math-expr lg">x<sup class="math-sup">2</sup> + ${half}x + ${half}x + <span class="hl-neg">[ 缺口 ]</span></span>`
                  : `<span class="math-expr lg">x<sup class="math-sup">2</sup> + ${bVal}x + <span class="hl-c">${sqArea}</span> = (x + ${half})<sup class="math-sup">2</sup></span>`
              }
            </div>

            ${
              stage === 0
                ? `
              <p style="margin:0; color:var(--ink-muted);">現在有一塊正方形 <strong>x²</strong> 和一塊長方形 <strong>${bVal}x</strong>。要怎麼拼成一個更大的正方形呢？</p>
              <button type="button" class="btn btn-primary" id="geo-btn-split">✂️ 步驟 1：把 ${bVal}x 沿虛線一刀切半！</button>
            `
                : stage === 1
                ? `
              <p style="margin:0; color:var(--ink-muted);">切半後的兩條 <strong>${half}x</strong> 貼在右邊和下面，右下角露出一個正方形缺口！</p>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span>缺口邊長是 <strong>${half}</strong>，面積 =</span>
                <input class="math-input sm" id="geo-gap-input" placeholder="?" />
                <button type="button" class="btn btn-accent btn-sm" id="geo-btn-fill" data-kb-submit="1">補上缺口！</button>
              </div>
              ${feedback ? `<div class="step-feedback err show" style="margin-top:4px;">${feedback}</div>` : ''}
            `
                : `
              <div class="step-feedback ok show" style="margin-top:0;">
                🎉 補滿成大正方形了！大正方形邊長是 <strong>(x + ${half})</strong>，所以補上的缺口剛好就是 <strong>(${bVal} ÷ 2)² = ${sqArea}</strong>！
              </div>
              <p style="margin:0; font-size:0.9rem; color:var(--ink-muted);">💡 老師或同學可以拖曳上方滑桿改換不同的 b 值，再拼一次體驗規律！</p>
            `
            }
          </div>
        </div>
      `;

      card.querySelector('#geo-b-slider').addEventListener('input', function (e) {
        bVal = Number(e.target.value);
        stage = 0;
        feedback = '';
        render();
      });

      const geoPrevBtn = card.querySelector('#geo-prev');
      if (geoPrevBtn) {
        geoPrevBtn.addEventListener('click', function () {
          stage = Math.max(0, stage - 1);
          feedback = '';
          window.MathApp.keyboard.close();
          render();
        });
      }

      card.querySelector('#geo-reset').addEventListener('click', function () {
        stage = 0;
        feedback = '';
        render();
      });

      const splitBtn = card.querySelector('#geo-btn-split');
      if (splitBtn) {
        splitBtn.addEventListener('click', function () {
          stage = 1;
          feedback = '';
          render();
        });
      }

      const fillBtn = card.querySelector('#geo-btn-fill');
      if (fillBtn) {
        fillBtn.addEventListener('click', function () {
          const val = card.querySelector('#geo-gap-input').value;
          if (M().isAnswerMatch(val, String(sqArea))) {
            stage = 2;
            feedback = '';
            window.MathApp.keyboard.close();
            window.MathApp.progress.markDone('ch4_2_geo_lab');
            render();
          } else {
            feedback = `再算一次喔！正方形缺口的長跟寬都是 ${half}，面積是 ${half} × ${half} = ?`;
            render();
          }
        });
      }
    }

    render();
  }

  /* ========================================================================
     觀念 3：利用配方法解一元二次方程式（對應南一 P.175–178、習作 P.54）
     ======================================================================== */
  function renderSec3(el) {
    el.innerHTML = `
      <div id="s3-demo"></div>
      <div id="s3-ex1"></div>
      <div id="s3-ex2"></div>
      <div id="s3-ex3"></div>
    `;

    const { v, sup, sqrt } = M();

    // 互動示範：x² + 8x - 5 = 0
    window.MathApp.stepEngine.mountDemo(el.querySelector('#s3-demo'), {
      title: '配方法解題五步驟：x² + 8x − 5 = 0',
      problemHtml: `<span class="math-expr lg">${sup(v(), 2)} + 8${v()} − 5 = 0</span>`,
      steps: [
        {
          title: '步驟 1：常數項移到等號右邊',
          tag: '清出空位',
          html: `<span class="math-expr lg">${sup(v(), 2)} + 8${v()} = 5</span>`,
          note: '−5 跨過等號變成 +5，把左邊留給 x² 和一次項。'
        },
        {
          title: '步驟 2：等號兩邊同加「一半的平方」',
          actionLabel: '兩邊同加 4² = 16',
          html: `<span class="math-expr lg">${sup(v(), 2)} + 8${v()} + <span class="hl-c">4²</span> = 5 + <span class="hl-c">16</span></span>`,
          note: '天平兩邊一定要加一樣的數（8 ÷ 2 = 4，4² = 16），等式才會保持平衡！'
        },
        {
          title: '步驟 3：左邊收合成完全平方式',
          actionLabel: '寫成 (x + 4)² = 21',
          html: `<span class="math-expr lg">(${v()} + 4)<sup class="math-sup">2</sup> = 21</span>`
        },
        {
          title: '步驟 4：兩邊開平方根',
          actionLabel: '開根號（記得 ±）',
          html: `<span class="math-expr lg">${v()} + 4 = ±${sqrt('21')}</span>`
        },
        {
          title: '步驟 5：移項寫出兩根',
          actionLabel: '算出最終答案',
          html: `<span class="math-expr lg">${v()} = −4 ± ${sqrt('21')}</span>`
        }
      ]
    });

    // 例題 1：x² - 6x = 6
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s3-ex1'), {
      id: 'ch4_2_s3_ex1',
      title: '例題 1（基礎）：用配方法解 x² − 6x = 6',
      problemHtml: `<span class="math-expr lg">${sup(v(), 2)} − 6${v()} = 6</span>`,
      steps: [
        {
          title: '步驟 1：兩邊同加「一半的平方」',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} − 6${v()} +</span>
            <input class="math-input sm" data-field="addL" placeholder="?" />
            <span class="math-expr">= 6 +</span>
            <input class="math-input sm" data-field="addR" placeholder="?" />
          `,
          fields: {
            addL: {
              accept: ['9', '3^2'],
              answerDisplay: '9',
              diagnose: (val) => (val === '3' || val === '-3' ? '3 只是 −6 的一半，還要「平方」喔（3² = 9）！' : null)
            },
            addR: { accept: ['9', '3^2'], answerDisplay: '9' }
          },
          hints: ['先找一次項係數 −6 的一半，是 −3。', '把 (−3) 平方得到 +9。', '天平兩邊都要加上 9。']
        },
        {
          title: '步驟 2：收合成完全平方式',
          renderBody: () => `
            <span class="math-expr">(${v()} −</span>
            <input class="math-input sm" data-field="p" placeholder="?" />
            <span class="math-expr">)<sup class="math-sup">2</sup> =</span>
            <input class="math-input sm" data-field="rhs" placeholder="?" />
          `,
          fields: {
            p: { accept: ['3'], answerDisplay: '3' },
            rhs: { accept: ['15'], answerDisplay: '15' }
          },
          hints: ['x² − 6x + 9 = (x − 3)²。', '右邊計算 6 + 9 = 15。', '兩格分別填入 3 與 15。']
        },
        {
          title: '步驟 3：開根號並移項求出 x',
          renderBody: () => `
            <span class="math-expr">${v()} − 3 = ±${sqrt('15')}  ⇒  ${v()} =</span>
            <input class="math-input" data-field="ans" placeholder="例: 3±√15" />
          `,
          fields: {
            ans: {
              accept: ['3±√15'],
              answerDisplay: '3±√15',
              diagnose: (val) => (val === '-3±√15' ? '小心移項！−3 移到右邊要變號成 +3 喔！' : null)
            }
          },
          hints: ['把左邊的 −3 移到右邊變成 +3。', '利用下方小鍵盤輸入 3、±、√、15。', '正確答案為：3±√15']
        }
      ]
    });

    // 例題 2：2x² - 12x - 8 = 0（領導係數不為 1）
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s3-ex2'), {
      id: 'ch4_2_s3_ex2',
      title: '例題 2（進階）：x² 係數不是 1 時怎麼辦？解 2x² − 12x − 8 = 0',
      context: '關鍵第一招：先把 x² 前面的係數 2 除掉，變成熟悉的 x² 開頭！',
      problemHtml: `<span class="math-expr lg"><span class="hl-a">2</span>${sup(v(), 2)} − 12${v()} − 8 = 0</span>`,
      steps: [
        {
          title: '步驟 1：等號兩邊同除以 2，並把常數項移到右邊',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} −</span>
            <input class="math-input sm" data-field="b" placeholder="?" />
            <span class="math-expr">${v()} =</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
          `,
          fields: {
            b: { accept: ['6'], answerDisplay: '6' },
            c: {
              accept: ['4'],
              answerDisplay: '4',
              diagnose: (val) => (val === '-4' ? '−8 ÷ 2 = −4，再移到等號右邊要變號成 +4 喔！' : null)
            }
          },
          hints: ['每一項都除以 2：2x²÷2 = x²，−12x÷2 = −6x，−8÷2 = −4。', '把 −4 移到等號右邊變成 +4。', '兩格分別填 6 與 4。']
        },
        {
          title: '步驟 2：兩邊同加 3² = 9，收合成完全平方式',
          renderBody: () => `
            <span class="math-expr">(${v()} − 3)<sup class="math-sup">2</sup> = 4 + 9 =</span>
            <input class="math-input sm" data-field="rhs" placeholder="?" />
          `,
          fields: {
            rhs: { accept: ['13'], answerDisplay: '13' }
          },
          hints: ['直接把 4 和 9 加起來即可！', '4 + 9 = 13。', '空格填 13。']
        },
        {
          title: '步驟 3：開根號求解',
          renderBody: () => `
            <span class="math-expr">${v()} =</span>
            <input class="math-input" data-field="ans" placeholder="例: 3±√13" />
          `,
          fields: {
            ans: { accept: ['3±√13'], answerDisplay: '3±√13' }
          },
          hints: ['x − 3 = ±√13。', '把 −3 移到右邊變 +3。', '輸入：3±√13']
        }
      ]
    });

    // 例題 3：雲林在地素養應用題
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#s3-ex3'), {
      id: 'ch4_2_s3_ex3',
      badgeText: '🍊 雲林在地情境',
      badgeClass: 'badge-local',
      yunlin: true,
      title: '例題 3：斗六阿伯的文旦苗圃擴建',
      context: '斗六阿伯有一塊邊長 x 公尺的正方形文旦苗圃。今年阿伯把其中一邊向外擴建 6 公尺，擴建後的長方形苗圃面積剛好是 40 平方公尺，列出方程式 x² + 6x = 40，請用配方法求出原苗圃邊長！',
      problemHtml: `<span class="math-expr lg">${sup(v(), 2)} + 6${v()} = 40</span>`,
      steps: [
        {
          title: '步驟 1：兩邊同補上「一半的平方」',
          renderBody: () => `
            <span class="math-expr">(${v()} + 3)<sup class="math-sup">2</sup> = 40 +</span>
            <input class="math-input sm" data-field="add" placeholder="?" />
            <span class="math-expr">=</span>
            <input class="math-input sm" data-field="sum" placeholder="?" />
          `,
          fields: {
            add: { accept: ['9'], answerDisplay: '9' },
            sum: { accept: ['49'], answerDisplay: '49' }
          },
          hints: ['6 的一半是 3，3² = 9。', '40 + 9 = 49，剛好是完全平方數！', '兩格分別填 9 與 49。']
        },
        {
          title: '步驟 2：開根號並選出合理的邊長',
          renderBody: () => `
            <span class="math-expr">${v()} + 3 = ±7  ⇒  ${v()} = 4 或 −10。因為邊長必須為正數，所以原正方形邊長 =</span>
            <input class="math-input sm" data-field="len" placeholder="?" />
            <span>公尺</span>
          `,
          fields: {
            len: {
              accept: ['4'],
              answerDisplay: '4',
              diagnose: (val) => (val === '-10' ? '苗圃邊長不可能是負數喔，請選正數那一個根！' : null)
            }
          },
          hints: ['在 4 與 −10 之間，哪一個才可能是實際土地的邊長？', '邊長 > 0，所以 −10 不合。', '答案是 4 公尺。']
        }
      ],
      completeHtml: '驗算看看：原邊長 4 公尺，一邊加長 6 公尺變成 10 公尺，面積 4 × 10 = 40 平方公尺，完全正確！'
    });
  }

  /* ========================================================================
     觀念 4：公式解組裝工廠 ＆ 判別式紅綠燈（對應南一 P.179–184）
     ======================================================================== */
  const FORMULA_PROBLEMS = [
    {
      id: 'ch4_2_f1',
      label: '① 綠燈題（兩相異實根）',
      eqHtml: 'x<sup class="math-sup">2</sup> − 5x + 2 = 0',
      a: 1,
      b: -5,
      c: 2,
      D: 17,
      negB: 5,
      twoA: 2,
      finalText: 'x = (5 ± √17) / 2',
      finalHtml: () => {
        const { frac, sqrt, v } = M();
        return `<span class="math-expr lg">${v()} = ${frac(`5 ± ${sqrt('17')}`, 2)}</span>`;
      },
      roots: [(5 + Math.sqrt(17)) / 2, (5 - Math.sqrt(17)) / 2]
    },
    {
      id: 'ch4_2_f2',
      label: '② 黃燈題（重根）',
      eqHtml: '4x<sup class="math-sup">2</sup> − 12x + 9 = 0',
      a: 4,
      b: -12,
      c: 9,
      D: 0,
      negB: 12,
      twoA: 8,
      finalText: 'x = 3/2（重根）',
      finalHtml: () => {
        const { frac, v } = M();
        return `<span class="math-expr lg">${v()} = ${frac('12 ± 0', 8)} = ${frac(3, 2)}</span>（重根）`;
      },
      roots: [1.5]
    },
    {
      id: 'ch4_2_f3',
      label: '③ 紅燈題（無實數解）',
      eqHtml: '2x<sup class="math-sup">2</sup> − 3x + 5 = 0',
      a: 2,
      b: -3,
      c: 5,
      D: -31,
      negB: 3,
      twoA: 4,
      finalHtml: () => `<span style="color:var(--rose); font-weight:800;">因為判別式 −31 &lt; 0，根號內不可為負，故「無實數解」！</span>`,
      roots: []
    },
    {
      id: 'ch4_2_f4',
      label: '④ 進階題（負 c 防呆＋約分）',
      eqHtml: '3x<sup class="math-sup">2</sup> + 4x − 2 = 0',
      a: 3,
      b: 4,
      c: -2,
      D: 40,
      negB: -4,
      twoA: 6,
      finalHtml: () => {
        const { frac, sqrt, v } = M();
        return `<span class="math-expr lg">${v()} = ${frac(`−4 ± ${sqrt('40')}`, 6)} = ${frac(`−4 ± 2${sqrt('10')}`, 6)} = ${frac(`−2 ± ${sqrt('10')}`, 3)}</span>`;
      },
      roots: [(-2 + Math.sqrt(10)) / 3, (-2 - Math.sqrt(10)) / 3]
    }
  ];

  function renderSec4(el) {
    const { frac, sqrt, v, sup } = M();
    let selectedIdx = 0;

    // 各題工廠狀態
    const states = FORMULA_PROBLEMS.map(() => ({
      step: 1, // 1: 抓 a,b,c -> 2: 算判別式 -> 3: 組裝公式 -> 4: 完成
      aVal: '',
      bVal: '',
      cVal: '',
      dVal: '',
      negBVal: '',
      dInVal: '',
      twoAVal: '',
      msg1: null,
      msg2: null,
      msg3: null,
      showApprox: false
    }));

    function render() {
      const prob = FORMULA_PROBLEMS[selectedIdx];
      const st = states[selectedIdx];

      const lightGreen = st.step >= 3 && prob.D > 0 ? 'on' : '';
      const lightYellow = st.step >= 3 && prob.D === 0 ? 'on' : '';
      const lightRed = st.step >= 3 && prob.D < 0 ? 'on' : '';

      let lightText = '等待輸入判別式 b² − 4ac 進行檢測…';
      if (st.step >= 3) {
        if (prob.D > 0) lightText = `🟢 綠燈（D = ${prob.D} > 0）：有「兩個相異實根」，繼續組裝公式！`;
        else if (prob.D === 0) lightText = `🟡 黃燈（D = 0）：有「重根（兩個相等實根）」，繼續算出重根！`;
        else lightText = `🔴 紅燈（D = ${prob.D} < 0）：無實數解！直接收工不用再往下算！`;
      }

      const selectorHtml = FORMULA_PROBLEMS.map((p, idx) => {
        const done = window.MathApp.progress.isDone(p.id);
        return `
          <button type="button" class="choice-pill ${idx === selectedIdx ? 'selected' : ''}" data-pick-f="${idx}">
            ${p.label} ${done ? '⭐' : ''}
          </button>
        `;
      }).join('');

      el.innerHTML = `
        <!-- 課本公式速查卡片 -->
        <div class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="card-badge badge-demo">📘 公式解與判別式速記</span>
              <h3 class="card-title">一元二次方程式的萬能解題工廠</h3>
            </div>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px;">
            <div>
              對 <span class="math-expr"><span class="hl-a">a</span>${sup(v(), 2)} + <span class="hl-b">b</span>${v()} + <span class="hl-c">c</span> = 0</span>（a ≠ 0），公式解為：
              <div style="margin-top:8px;">
                <span class="math-expr lg">${v()} = ${frac(`−b ± ${sqrt('b² − 4ac')}`, '2a')}</span>
              </div>
            </div>
            <div style="background:var(--bg-soft); padding:12px 16px; border-radius:12px; font-size:0.9rem;">
              <strong>🚦 判別式 D = b² − 4ac 紅綠燈：</strong><br/>
              🟢 D &gt; 0：兩相異實根 ｜ 🟡 D = 0：重根 ｜ 🔴 D &lt; 0：無實數解
            </div>
          </div>
        </div>

        <!-- 互動公式解組裝工廠 -->
        <div class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="card-badge badge-lab">🏭 公式解組裝工廠</span>
              <h3 class="card-title">選擇題目，親手一步步組裝！</h3>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${st.step > 1 ? `<button type="button" class="btn btn-outline btn-sm" id="f-prev">← 返回上一步</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" id="f-reset">重做這題</button>
            </div>
          </div>

          <div class="choice-row" style="margin-bottom:16px;">${selectorHtml}</div>

          <div class="problem-box">
            <p class="problem-context">請依序抓出係數 → 檢測判別式紅綠燈 → 組裝公式求出解：</p>
            <div class="problem-eq"><span class="math-expr lg">${prob.eqHtml}</span></div>
          </div>

          <div class="step-list">
            <!-- Step 1: 抓取 a, b, c -->
            <div class="step-row ${st.step > 1 ? 'done' : 'active'} kb-scope">
              <div class="step-header">
                <span class="step-label"><span class="step-num-dot">${st.step > 1 ? '✓' : '1'}</span>步驟 1：抓出係數 a、b、c（注意負號要一起帶走！）</span>
              </div>
              <div class="step-body">
                <span class="hl-a">a =</span> <input class="math-input sm" id="f-a" value="${st.aVal}" ${st.step > 1 ? 'disabled' : ''} placeholder="?" />
                <span class="hl-b">b =</span> <input class="math-input sm" id="f-b" value="${st.bVal}" ${st.step > 1 ? 'disabled' : ''} placeholder="?" />
                <span class="hl-c">c =</span> <input class="math-input sm" id="f-c" value="${st.cVal}" ${st.step > 1 ? 'disabled' : ''} placeholder="?" />
              </div>
              ${
                st.step === 1
                  ? `
                <div class="step-actions">
                  <button type="button" class="btn btn-primary btn-sm" id="f-check-1" data-kb-submit="1">確認係數</button>
                </div>
                <div class="teacher-reveal-bar">
                  <button type="button" class="btn btn-accent btn-sm" id="f-rev-1">📽️ 老師揭曉 a, b, c</button>
                </div>
              `
                  : ''
              }
              ${st.msg1 ? `<div class="step-feedback ${st.msg1.type} show">${st.msg1.text}</div>` : ''}
            </div>

            <!-- Step 2: 判別式檢測儀 -->
            <div class="step-row ${st.step < 2 ? 'locked' : st.step > 2 ? 'done' : 'active'} kb-scope">
              <div class="step-header">
                <span class="step-label"><span class="step-num-dot">${st.step > 2 ? '✓' : '2'}</span>步驟 2：送進「判別式紅綠燈」檢測</span>
              </div>
              <div class="step-body" style="flex-direction:column; align-items:flex-start;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="math-expr">D = (${prob.b})² − 4 × (${prob.a}) × (${prob.c}) =</span>
                  <input class="math-input sm" id="f-d" value="${st.dVal}" ${st.step > 2 ? 'disabled' : ''} placeholder="?" />
                </div>
                <div class="traffic-light-box" style="width:100%; margin-top:6px;">
                  <div class="lights-housing">
                    <span class="light-bulb red ${lightRed}"></span>
                    <span class="light-bulb yellow ${lightYellow}"></span>
                    <span class="light-bulb green ${lightGreen}"></span>
                  </div>
                  <div class="traffic-status-text">${lightText}</div>
                </div>
              </div>
              ${
                st.step === 2
                  ? `
                <div class="step-actions">
                  <button type="button" class="btn btn-primary btn-sm" id="f-check-2" data-kb-submit="1">啟動紅綠燈檢測</button>
                </div>
                <div class="teacher-reveal-bar">
                  <button type="button" class="btn btn-accent btn-sm" id="f-rev-2">📽️ 老師揭曉判別式</button>
                </div>
              `
                  : ''
              }
              ${st.msg2 ? `<div class="step-feedback ${st.msg2.type} show">${st.msg2.text}</div>` : ''}
            </div>

            <!-- Step 3: 組裝公式（僅 D >= 0 顯示） -->
            ${
              prob.D >= 0
                ? `
              <div class="step-row ${st.step < 3 ? 'locked' : st.step > 3 ? 'done' : 'active'} kb-scope">
                <div class="step-header">
                  <span class="step-label"><span class="step-num-dot">${st.step > 3 ? '✓' : '3'}</span>步驟 3：把 −b、D、2a 填入公式骨架</span>
                </div>
                <div class="step-body">
                  <div class="formula-skeleton">
                    <span class="math-expr lg">${v()} =</span>
                    <span class="math-frac">
                      <span class="math-frac-num" style="display:flex; align-items:center; gap:6px; padding-bottom:6px;">
                        <input class="math-input sm" id="f-negb" value="${st.negBVal}" ${st.step > 3 ? 'disabled' : ''} placeholder="-b" />
                        <span>±</span>
                        <span class="math-sqrt">
                          <span class="math-sqrt-sign">√</span>
                          <span class="math-sqrt-body">
                            <input class="math-input sm" id="f-din" value="${st.dInVal}" ${st.step > 3 ? 'disabled' : ''} placeholder="D" />
                          </span>
                        </span>
                      </span>
                      <span class="math-frac-den" style="padding-top:6px;">
                        <input class="math-input sm" id="f-twoa" value="${st.twoAVal}" ${st.step > 3 ? 'disabled' : ''} placeholder="2a" />
                      </span>
                    </span>
                  </div>
                </div>
                ${
                  st.step === 3
                    ? `
                  <div class="step-actions">
                    <button type="button" class="btn btn-primary btn-sm" id="f-check-3" data-kb-submit="1">組裝完成！</button>
                  </div>
                  <div class="teacher-reveal-bar">
                    <button type="button" class="btn btn-accent btn-sm" id="f-rev-3">📽️ 老師揭曉公式代入</button>
                  </div>
                `
                    : ''
                }
                ${st.msg3 ? `<div class="step-feedback ${st.msg3.type} show">${st.msg3.text}</div>` : ''}
              </div>
            `
                : ''
            }
          </div>

          <!-- 完成總結與根號近似計算機 -->
          ${
            st.step === 4
              ? `
            <div class="step-feedback ok show" style="margin-top:16px;">
              <div style="margin-bottom:8px;">🎉 完成！最終解為：</div>
              <div>${prob.finalHtml()}</div>
              ${
                prob.roots.length > 0
                  ? `
                <div style="margin-top:12px;">
                  <button type="button" class="btn btn-soft btn-sm" id="f-toggle-approx">
                    🧮 ${st.showApprox ? '隱藏' : '開啟'}計算機近似值與代回驗算（課綱 A-8-7）
                  </button>
                </div>
                ${
                  st.showApprox
                    ? `
                  <div class="approx-box">
                    ${prob.roots
                      .map((r, i) => {
                        const rounded = r.toFixed(2);
                        const checkVal = prob.a * r * r + prob.b * r + prob.c;
                        return `<div>根 ${i + 1}：<strong>x ≈ ${rounded}</strong>（精確值代回原式 = ${Math.abs(checkVal) < 1e-9 ? '0' : checkVal.toFixed(4)} ✓）</div>`;
                      })
                      .join('')}
                  </div>
                `
                    : ''
                }
              `
                  : ''
              }
            </div>
          `
              : ''
          }

          ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml(prob.id) : ''}
        </div>
      `;

      if (window.MathApp.scratchpad) {
        window.MathApp.scratchpad.hydrate(el);
      }

      // 切換題目
      el.querySelectorAll('[data-pick-f]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedIdx = Number(btn.dataset.pickF);
          window.MathApp.keyboard.close();
          render();
        });
      });

      // 返回上一步
      const fPrevBtn = el.querySelector('#f-prev');
      if (fPrevBtn) {
        fPrevBtn.addEventListener('click', () => {
          if (st.step === 4 && prob.D < 0) {
            st.step = 2;
            st.msg2 = null;
          } else if (st.step === 4) {
            st.step = 3;
            st.msg3 = null;
            st.showApprox = false;
          } else if (st.step === 3) {
            st.step = 2;
            st.msg2 = null;
          } else if (st.step === 2) {
            st.step = 1;
            st.msg1 = null;
          }
          window.MathApp.keyboard.close();
          render();
        });
      }

      // 重設本題
      el.querySelector('#f-reset').addEventListener('click', () => {
        states[selectedIdx] = {
          step: 1,
          aVal: '',
          bVal: '',
          cVal: '',
          dVal: '',
          negBVal: '',
          dInVal: '',
          twoAVal: '',
          msg1: null,
          msg2: null,
          msg3: null,
          showApprox: false
        };
        window.MathApp.keyboard.close();
        render();
      });

      // 綁定 Step 1
      const c1 = el.querySelector('#f-check-1');
      if (c1) {
        c1.addEventListener('click', () => {
          st.aVal = el.querySelector('#f-a').value;
          st.bVal = el.querySelector('#f-b').value;
          st.cVal = el.querySelector('#f-c').value;
          const okA = M().isAnswerMatch(st.aVal, String(prob.a));
          const okB = M().isAnswerMatch(st.bVal, String(prob.b));
          const okC = M().isAnswerMatch(st.cVal, String(prob.c));

          if (okA && okB && okC) {
            st.step = 2;
            st.msg1 = { type: 'ok', text: `✅ 正確抓出 a = ${prob.a}、b = ${prob.b}、c = ${prob.c}！` };
            window.MathApp.keyboard.close();
            if (window.MathApp.celebrate) window.MathApp.celebrate.stepSuccess();
          } else if (!okB && M().isAnswerMatch(st.bVal, String(Math.abs(prob.b)))) {
            st.msg1 = { type: 'err', text: '抓 b 的時候漏掉負號囉！係數前面的「−」一定要一起帶走！' };
          } else if (!okC && M().isAnswerMatch(st.cVal, String(Math.abs(prob.c)))) {
            st.msg1 = { type: 'err', text: '抓 c 的時候漏掉負號囉！常數項前面的「−」要一起帶走！' };
          } else {
            st.msg1 = { type: 'err', text: '再核對一下 x²、x 和常數項前面的數字（包含正負號）喔！' };
          }
          render();
        });
      }

      const r1 = el.querySelector('#f-rev-1');
      if (r1) {
        r1.addEventListener('click', () => {
          st.aVal = String(prob.a);
          st.bVal = String(prob.b);
          st.cVal = String(prob.c);
          st.step = 2;
          st.msg1 = { type: 'ok', text: `a = ${prob.a}、b = ${prob.b}、c = ${prob.c}` };
          render();
        });
      }

      // 綁定 Step 2
      const c2 = el.querySelector('#f-check-2');
      if (c2) {
        c2.addEventListener('click', () => {
          st.dVal = el.querySelector('#f-d').value;
          if (M().isAnswerMatch(st.dVal, String(prob.D))) {
            st.step = prob.D < 0 ? 4 : 3;
            st.msg2 = { type: 'ok', text: `✅ 判別式計算正確！D = ${prob.D}` };
            window.MathApp.keyboard.close();
            if (prob.D < 0) window.MathApp.progress.markDone(prob.id);
            else if (window.MathApp.celebrate) window.MathApp.celebrate.stepSuccess();
          } else {
            const bSq = prob.b * prob.b;
            const fourAC = 4 * prob.a * prob.c;
            st.msg2 = {
              type: 'err',
              text: `再檢查一下喔：(${prob.b})² = ${bSq}，而 4×(${prob.a})×(${prob.c}) = ${fourAC}，兩數相減是多少？`
            };
          }
          render();
        });
      }

      const r2 = el.querySelector('#f-rev-2');
      if (r2) {
        r2.addEventListener('click', () => {
          st.dVal = String(prob.D);
          st.step = prob.D < 0 ? 4 : 3;
          st.msg2 = { type: 'ok', text: `D = ${prob.D}` };
          render();
        });
      }

      // 綁定 Step 3
      const c3 = el.querySelector('#f-check-3');
      if (c3) {
        c3.addEventListener('click', () => {
          st.negBVal = el.querySelector('#f-negb').value;
          st.dInVal = el.querySelector('#f-din').value;
          st.twoAVal = el.querySelector('#f-twoa').value;

          const okNegB = M().isAnswerMatch(st.negBVal, String(prob.negB));
          const okD = M().isAnswerMatch(st.dInVal, String(prob.D));
          const okTwoA = M().isAnswerMatch(st.twoAVal, String(prob.twoA));

          if (okNegB && okD && okTwoA) {
            st.step = 4;
            st.msg3 = { type: 'ok', text: '✅ 公式組裝完全正確！' };
            window.MathApp.keyboard.close();
            window.MathApp.progress.markDone(prob.id);
          } else if (!okNegB) {
            st.msg3 = { type: 'err', text: `分子前面是「−b」喔！原本 b = ${prob.b}，加上負號會變成 ${prob.negB}！` };
          } else if (!okTwoA) {
            st.msg3 = { type: 'err', text: `分母是 2a，也就是 2 × ${prob.a} = ?` };
          } else {
            st.msg3 = { type: 'err', text: `根號裡面直接填入剛剛算好的判別式 D = ${prob.D} 喔！` };
          }
          render();
        });
      }

      const r3 = el.querySelector('#f-rev-3');
      if (r3) {
        r3.addEventListener('click', () => {
          st.negBVal = String(prob.negB);
          st.dInVal = String(prob.D);
          st.twoAVal = String(prob.twoA);
          st.step = 4;
          st.msg3 = { type: 'ok', text: '已揭曉公式代入結果。' };
          render();
        });
      }

      const approxBtn = el.querySelector('#f-toggle-approx');
      if (approxBtn) {
        approxBtn.addEventListener('click', () => {
          st.showApprox = !st.showApprox;
          render();
        });
      }
    }

    render();
  }

  window.MathApp.units.ch4_2 = { mount };
})();
