/* ==========================================================================
   ch5_1.js — 5-1 相對與累積次數分配圖表（Phase 2 完整互動單元）
   對齊 115 南一版 數學二上 P.198–209 與習作 P.65–70，融入雲林在地統計情境
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};
  window.MathApp.units = window.MathApp.units || {};

  const M = () => window.MathApp.math;
  let activeTab = 'sec1';

  const TABS = [
    { id: 'sec1', num: '1', label: '相對次數表與折線圖' },
    { id: 'sec2', num: '2', label: '累積次數與累積圖表' },
    { id: 'sec3', num: '3', label: '圖表判讀探照燈' },
    { id: 'sec4', num: '4', label: '雙班比較與會考迷思' }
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
        <span class="teacher-banner-text">📽️ 老師投影模式：可點擊「老師揭曉」或搭配「🖊️ 畫面批註」直接在折線圖上圈選組中點、組上限與區間差。</span>
      </div>

      <div class="unit-topbar">
        <div class="unit-title-group">
          <button type="button" class="btn btn-outline btn-sm" id="btn-back-home">← 回章節首頁</button>
          <span class="unit-code">5-1</span>
          <h1>相對與累積次數分配圖表</h1>
        </div>
      </div>

      <nav class="subtabs" aria-label="5-1 觀念切換">${tabsHtml}</nav>
      <div id="ch5-1-content"></div>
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

    const contentEl = root.querySelector('#ch5-1-content');
    if (activeTab === 'sec1') renderSec1(contentEl);
    else if (activeTab === 'sec2') renderSec2(contentEl);
    else if (activeTab === 'sec3') renderSec3(contentEl);
    else if (activeTab === 'sec4') renderSec4(contentEl);
  }

  /* ========================================================================
     觀念 1：相對次數分配表 ↔ SVG 折線圖即時連動（斗六文旦重量統計）
     ======================================================================== */
  function renderSec1(el) {
    el.innerHTML = `
      <div id="c5-s1-demo"></div>
      <div class="card" id="c5-s1-lab"></div>
      <div id="c5-s1-ex"></div>
    `;

    const { frac } = M();

    // 課本示範
    window.MathApp.stepEngine.mountDemo(el.querySelector('#c5-s1-demo'), {
      title: '什麼是相對次數？折線圖要描在哪裡？',
      problemHtml: `<span class="math-expr lg">相對次數 ＝ ${frac('各組次數', '總次數')} × 100％</span>`,
      steps: [
        {
          title: '步驟 1：把人數（次數）換算成百分比',
          tag: '核心公式',
          html: `例如全班 80 顆文旦中，有 10 顆落在 500～600 公克，相對次數就是 <span class="math-expr">${frac(10, 80)} × 100％ = 12.5％</span>。`,
          note: '所有組別的相對次數加起來，總和一定等於 100％！'
        },
        {
          title: '步驟 2：畫「相對次數分配折線圖」的描點位置',
          actionLabel: '看描點秘訣（組中點！）',
          html: `畫相對次數折線圖時，橫坐標要取每一組的 <span class="hl-b">組中點</span>（例如 500～600 的組中點是 <strong>550</strong>），再把各點用直線段連起來！`
        }
      ]
    });

    // 互動表格 ↔ SVG 折線圖連動實驗室
    mountPomeloLab(el.querySelector('#c5-s1-lab'));

    // 延伸判讀例題
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c5-s1-ex'), {
      id: 'ch5_1_s1_ex1',
      badgeText: '🍊 雲林在地情境',
      badgeClass: 'badge-local',
      yunlin: true,
      title: '例題：利用相對次數推估大批量文旦',
      context: '根據上方斗六文旦合作社的抽樣結果（400～500g 佔 5%，500～600g 佔 12.5%，600～700g 佔 30%）：',
      problemHtml: '若今年合作社共採收 <strong>400 顆</strong>文旦，請依比例推估各區間顆數！',
      steps: [
        {
          title: '步驟 1：哪一組重量所占的相對次數最多？（填入最高百分比）',
          renderBody: () => `
            <span>600～700 公克組最多，占了</span>
            <input class="math-input sm" data-field="maxp" placeholder="?" />
            <span>％</span>
          `,
          fields: { maxp: { accept: ['30'], answerDisplay: '30' } },
          hints: ['看上方表格「相對次數(%)」欄位中最大的數字。', '600～700 公克有 24 顆，佔 30%。', '填入 30。']
        },
        {
          title: '步驟 2：重量「未滿 600 公克」的文旦共占幾％？',
          renderBody: () => `
            <span>5％ + 12.5％ =</span>
            <input class="math-input sm" data-field="subp" placeholder="?" />
            <span>％</span>
          `,
          fields: { subp: { accept: ['17.5'], answerDisplay: '17.5' } },
          hints: ['「未滿 600 公克」包含 400～500 與 500～600 兩組。', '5 + 12.5 = 17.5。', '填入 17.5。']
        },
        {
          title: '步驟 3：若共採收 400 顆，未滿 600 公克的文旦約有幾顆？',
          renderBody: () => `
            <span>400 × 17.5％ =</span>
            <input class="math-input sm" data-field="est" placeholder="?" />
            <span>顆</span>
          `,
          fields: { est: { accept: ['70'], answerDisplay: '70' } },
          hints: ['把 17.5% 寫成 17.5 / 100，再乘以 400。', '400 ÷ 100 = 4，4 × 17.5 = 70。', '填入 70。']
        }
      ]
    });
  }

  /** 斗六文旦 80 顆：表格填空 ↔ SVG 相對次數折線圖即時連動 */
  function mountPomeloLab(card) {
    const rows = [
      { range: '400～500', mid: 450, count: 4, pct: 5, editCount: false, editPct: false },
      { range: '500～600', mid: 550, count: 10, pct: 12.5, editCount: false, editPct: false },
      { range: '600～700', mid: 650, count: 24, pct: 30, editCount: true, editPct: false },
      { range: '700～800', mid: 750, count: 14, pct: 17.5, editCount: false, editPct: true },
      { range: '800～900', mid: 850, count: 20, pct: 25, editCount: true, editPct: true },
      { range: '900～1000', mid: 950, count: 8, pct: 10, editCount: false, editPct: false }
    ];

    const inputs = { c2: '', p3: '', c4: '', p4: '' };
    const solved = { c2: false, p3: false, c4: false, p4: false };
    let msg = null;

    function getCurrentPct(idx) {
      if (idx === 3) return solved.p3 ? 17.5 : null;
      if (idx === 4) return solved.p4 ? 25 : null;
      return rows[idx].pct;
    }

    function render() {
      const allDone = Object.values(solved).every(Boolean);

      const tbodyHtml = rows
        .map((r, idx) => {
          const cCell =
            idx === 2
              ? `<input class="math-input tbl ${solved.c2 ? 'correct' : ''}" data-key="c2" value="${inputs.c2}" ${solved.c2 ? 'disabled' : ''} placeholder="?" />`
              : idx === 4
              ? `<input class="math-input tbl ${solved.c4 ? 'correct' : ''}" data-key="c4" value="${inputs.c4}" ${solved.c4 ? 'disabled' : ''} placeholder="?" />`
              : r.count;

          const pCell =
            idx === 3
              ? `<input class="math-input tbl ${solved.p3 ? 'correct' : ''}" data-key="p3" value="${inputs.p3}" ${solved.p3 ? 'disabled' : ''} placeholder="?" />`
              : idx === 4
              ? `<input class="math-input tbl ${solved.p4 ? 'correct' : ''}" data-key="p4" value="${inputs.p4}" ${solved.p4 ? 'disabled' : ''} placeholder="?" />`
              : r.pct;

          return `
            <tr>
              <td>${r.range}</td>
              <td><span class="hl-b">${r.mid}</span></td>
              <td>${cCell}</td>
              <td>${pCell}%</td>
            </tr>
          `;
        })
        .join('');

      // 繪製 SVG 相對次數折線圖
      const W = 440, H = 260, padL = 46, padR = 20, padT = 22, padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xPos = (i) => padL + ((i + 0.5) / rows.length) * plotW;
      const yPos = (pct) => padT + plotH - (pct / 35) * plotH;

      let gridHtml = '';
      for (let y = 0; y <= 35; y += 5) {
        const py = yPos(y);
        gridHtml += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
        gridHtml += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="#64748b">${y}%</text>`;
      }

      let xLabels = '';
      const validPts = [];
      rows.forEach((r, i) => {
        const cx = xPos(i);
        xLabels += `<text x="${cx}" y="${H - 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">${r.mid}</text>`;
        const p = getCurrentPct(i);
        if (p !== null) {
          validPts.push({ i, cx, cy: yPos(p), p });
        }
      });

      // 只連相鄰已完成的點
      let segsHtml = '';
      for (let k = 0; k < validPts.length - 1; k++) {
        if (validPts[k + 1].i === validPts[k].i + 1) {
          segsHtml += `<line x1="${validPts[k].cx}" y1="${validPts[k].cy}" x2="${validPts[k + 1].cx}" y2="${validPts[k + 1].cy}" stroke="#2563eb" stroke-width="3" />`;
        }
      }

      const dotsHtml = validPts
        .map(
          (pt) => `
        <circle cx="${pt.cx}" cy="${pt.cy}" r="6" fill="#2563eb" stroke="#fff" stroke-width="2" />
        <text x="${pt.cx}" y="${pt.cy - 10}" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">${pt.p}%</text>
      `
        )
        .join('');

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">📊 表格 ↔ 折線圖即時連動</span>
            <h3 class="card-title">斗六文旦 80 顆重量相對次數分配表</h3>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" id="p1-reset">重填表格</button>
          </div>
        </div>

        <div class="stat-split kb-scope">
          <div>
            <div class="stat-table-wrap">
              <table class="stat-table">
                <thead>
                  <tr>
                    <th>重量 (g)</th>
                    <th>組中點</th>
                    <th>次數 (顆)</th>
                    <th>相對次數</th>
                  </tr>
                </thead>
                <tbody>
                  ${tbodyHtml}
                  <tr class="total-row">
                    <td colspan="2">總計</td>
                    <td>80 顆</td>
                    <td>100%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="step-actions">
              ${!allDone ? `<button type="button" class="btn btn-primary btn-sm" id="p1-check" data-kb-submit="1">檢查表格並更新折線圖</button>` : ''}
            </div>
            <div class="teacher-reveal-bar">
              ${!allDone ? `<button type="button" class="btn btn-accent btn-sm" id="p1-reveal">📽️ 老師一鍵填完表格</button>` : ''}
            </div>
            ${msg ? `<div class="step-feedback ${msg.type} show">${msg.text}</div>` : ''}
          </div>

          <div class="chart-panel">
            <div class="chart-title-bar">
              <span>📈 相對次數分配折線圖</span>
              <span class="card-badge badge-demo">橫軸＝組中點</span>
            </div>
            <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
              ${gridHtml}
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
              <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
              ${segsHtml}
              ${dotsHtml}
              ${xLabels}
              <text x="${W / 2 + 12}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#475569">組中點重量 (公克)</text>
            </svg>
          </div>
        </div>

        ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml('ch5_1_pomelo_lab') : ''}
      `;

      if (window.MathApp.scratchpad) window.MathApp.scratchpad.hydrate(card);

      card.querySelectorAll('.math-input.tbl').forEach((inp) => {
        inp.addEventListener('input', () => {
          inputs[inp.dataset.key] = inp.value;
          inp.classList.remove('wrong');
        });
      });

      const checkBtn = card.querySelector('#p1-check');
      if (checkBtn) {
        checkBtn.addEventListener('click', () => {
          let newlySolved = 0;
          let wrongFound = false;

          const targets = { c2: '24', p3: '17.5', c4: '20', p4: '25' };
          Object.keys(targets).forEach((k) => {
            if (solved[k]) return;
            if (!inputs[k].trim()) return;
            if (M().isAnswerMatch(inputs[k], targets[k])) {
              solved[k] = true;
              newlySolved++;
            } else {
              wrongFound = true;
            }
          });

          if (Object.values(solved).every(Boolean)) {
            msg = { type: 'ok', text: '🎉 表格全部完成！右側的相對次數折線圖已經完整畫出來囉！' };
            window.MathApp.keyboard.close();
            window.MathApp.progress.markDone('ch5_1_pomelo_lab');
          } else if (newlySolved > 0) {
            msg = { type: 'ok', text: `✅ 太棒了！剛填對 ${newlySolved} 格，右側折線圖已自動更新！請繼續填完剩下的空格。` };
            if (window.MathApp.celebrate) window.MathApp.celebrate.stepSuccess();
          } else if (wrongFound) {
            msg = { type: 'err', text: '有格子算錯囉！提示：總數是 80 顆（600～700g 是 80×30%=24；700～800g 是 14÷80×100%=17.5%）。' };
          } else {
            msg = { type: 'hint', text: '請先點選表格中的「?」空格填入數字喔！' };
          }
          render();
        });
      }

      const revBtn = card.querySelector('#p1-reveal');
      if (revBtn) {
        revBtn.addEventListener('click', () => {
          inputs.c2 = '24'; inputs.p3 = '17.5'; inputs.c4 = '20'; inputs.p4 = '25';
          solved.c2 = solved.p3 = solved.c4 = solved.p4 = true;
          msg = { type: 'ok', text: '已展開完整表格與折線圖。' };
          render();
        });
      }

      card.querySelector('#p1-reset').addEventListener('click', () => {
        inputs.c2 = inputs.p3 = inputs.c4 = inputs.p4 = '';
        solved.c2 = solved.p3 = solved.c4 = solved.p4 = false;
        msg = null;
        render();
      });
    }

    render();
  }

  /* ========================================================================
     觀念 2：累積次數 ＆ 累積相對次數（水桶動畫 ＋ 50 人聽力測驗表格連動）
     ======================================================================== */
  function renderSec2(el) {
    el.innerHTML = `
      <div class="card" id="c5-s2-bucket"></div>
      <div class="card" id="c5-s2-lab"></div>
    `;

    mountBucketDemo(el.querySelector('#c5-s2-bucket'));
    mountListeningLab(el.querySelector('#c5-s2-lab'));
  }

  /** 累積水桶階梯動畫示範 */
  function mountBucketDemo(card) {
    const groups = [
      { label: '60分以下', add: 8 },
      { label: '70分以下', add: 12 },
      { label: '80分以下', add: 18 },
      { label: '90分以下', add: 12 }
    ];
    let step = 1; // 1..4

    function render() {
      let running = 0;
      const colsHtml = groups
        .map((g, idx) => {
          const active = idx < step;
          if (active) running += g.add;
          const pct = active ? Math.round((running / 50) * 100) : 0;
          return `
            <div class="bucket-col">
              <div style="font-size:0.78rem; font-weight:800; color:${active ? 'var(--primary-dark)' : 'var(--ink-light)'};">
                ${active ? `+${g.add}人 → ${running}人` : `待倒入 (${g.add}人)`}
              </div>
              <div class="bucket-bar-wrap">
                <div class="bucket-fill" style="height:${pct}%;">${active ? `${pct}%` : ''}</div>
              </div>
              <div class="bucket-label">${g.label}</div>
            </div>
          `;
        })
        .join('');

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-demo">🪣 累積水桶動畫</span>
            <h3 class="card-title">為什麼累積折線圖一定是「只升不降」？</h3>
          </div>
          <div style="display:flex; gap:8px;">
            ${step > 1 ? `<button type="button" class="btn btn-outline btn-sm" id="bk-prev">← 返回上一步</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" id="bk-reset">重播</button>
          </div>
        </div>

        <p style="margin:0 0 12px; color:var(--ink-muted);">「以下累積次數」就像把每一組的人數依序倒進水桶裡累加，最後一組一定剛好裝滿總人數（50 人＝100%）。<strong>畫累積折線圖時，橫軸要描在每組的「組上限」喔！</strong></p>

        <div class="bucket-row">${colsHtml}</div>

        <div class="step-actions" style="margin-top:14px;">
          ${
            step < groups.length
              ? `<button type="button" class="btn btn-primary" id="bk-next">💧 倒入下一組（${groups[step].label}）→</button>`
              : `<div class="step-feedback ok show" style="margin-top:0; width:100%;">🎉 裝滿了！所以累積折線圖一定從 0% 出發、只升不降、最後停在 100%！</div>`
          }
        </div>
      `;

      const nextBtn = card.querySelector('#bk-next');
      if (nextBtn) nextBtn.addEventListener('click', () => { step++; render(); });
      const prevBtn = card.querySelector('#bk-prev');
      if (prevBtn) prevBtn.addEventListener('click', () => { step--; render(); });
      card.querySelector('#bk-reset').addEventListener('click', () => { step = 1; render(); });
    }

    render();
  }

  /** 50 位學生英文聽力測驗：累積次數 & 累積相對次數表格 ↔ 折線圖連動（對齊習作 P.66 題 3） */
  function mountListeningLab(card) {
    const rows = [
      { range: '40～50', upper: 50, freq: 5, cum: 5, rel: 10, cumRel: 10 },
      { range: '50～60', upper: 60, freq: 6, cum: 11, rel: 12, cumRel: 22 },
      { range: '60～70', upper: 70, freq: 10, cum: 21, rel: 20, cumRel: 42 },
      { range: '70～80', upper: 80, freq: 11, cum: 32, rel: 22, cumRel: 64 },
      { range: '80～90', upper: 90, freq: 6, cum: 38, rel: 12, cumRel: 76 },
      { range: '90～100', upper: 100, freq: 12, cum: 50, rel: 24, cumRel: 100 }
    ];

    // 學生需填寫的格子
    const blanks = {
      cr1: { ans: '22', val: '', ok: false },
      c2: { ans: '21', val: '', ok: false },
      cr2: { ans: '42', val: '', ok: false },
      c3: { ans: '32', val: '', ok: false },
      cr3: { ans: '64', val: '', ok: false },
      c4: { ans: '38', val: '', ok: false },
      cr4: { ans: '76', val: '', ok: false }
    };
    let msg = null;

    function getCumRel(idx) {
      if (idx === 0) return 10;
      if (idx === 5) return 100;
      const key = `cr${idx}`;
      return blanks[key].ok ? rows[idx].cumRel : null;
    }

    function render() {
      const allDone = Object.values(blanks).every((b) => b.ok);

      const tbodyHtml = rows
        .map((r, idx) => {
          const cKey = `c${idx}`;
          const crKey = `cr${idx}`;
          const cCell = blanks[cKey]
            ? `<input class="math-input tbl ${blanks[cKey].ok ? 'correct' : ''}" data-bk="${cKey}" value="${blanks[cKey].val}" ${blanks[cKey].ok ? 'disabled' : ''} placeholder="?" />`
            : r.cum;
          const crCell = blanks[crKey]
            ? `<input class="math-input tbl ${blanks[crKey].ok ? 'correct' : ''}" data-bk="${crKey}" value="${blanks[crKey].val}" ${blanks[crKey].ok ? 'disabled' : ''} placeholder="?" />`
            : r.cumRel;

          return `
            <tr>
              <td>${r.range}</td>
              <td>${r.freq}</td>
              <td>${cCell}</td>
              <td>${r.rel}%</td>
              <td>${crCell}%</td>
            </tr>
          `;
        })
        .join('');

      // SVG 累積相對次數折線圖（含起點 (40, 0%)，橫軸＝組上限 40,50,60,70,80,90,100）
      const W = 440, H = 260, padL = 46, padR = 20, padT = 22, padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xVals = [40, 50, 60, 70, 80, 90, 100];
      const xPos = (val) => padL + ((val - 40) / 60) * plotW;
      const yPos = (pct) => padT + plotH - (pct / 100) * plotH;

      let gridHtml = '';
      for (let y = 0; y <= 100; y += 20) {
        const py = yPos(y);
        gridHtml += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
        gridHtml += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="#64748b">${y}%</text>`;
      }

      const xLabels = xVals
        .map((v) => `<text x="${xPos(v)}" y="${H - 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#136053">${v}</text>`)
        .join('');

      const pts = [{ idx: 0, x: 40, y: 0 }];
      rows.forEach((r, i) => {
        const val = getCumRel(i);
        if (val !== null) pts.push({ idx: i + 1, x: r.upper, y: val });
      });

      let segsHtml = '';
      for (let k = 0; k < pts.length - 1; k++) {
        if (pts[k + 1].idx === pts[k].idx + 1) {
          segsHtml += `<line x1="${xPos(pts[k].x)}" y1="${yPos(pts[k].y)}" x2="${xPos(pts[k + 1].x)}" y2="${yPos(pts[k + 1].y)}" stroke="#1b7f6e" stroke-width="3" />`;
        }
      }

      const dotsHtml = pts
        .map(
          (pt) => `
        <circle cx="${xPos(pt.x)}" cy="${yPos(pt.y)}" r="5.5" fill="#1b7f6e" stroke="#fff" stroke-width="2" />
        <text x="${xPos(pt.x)}" y="${yPos(pt.y) - 9}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#136053">${pt.y}%</text>
      `
        )
        .join('');

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-example">✏️ 互動例題（南一習作 P.66）</span>
            <h3 class="card-title">50 位八年級學生英文聽力測驗成績</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="l2-reset">重填</button>
        </div>

        <div class="stat-split kb-scope">
          <div>
            <div class="stat-table-wrap">
              <table class="stat-table">
                <thead>
                  <tr>
                    <th>成績(分)</th>
                    <th>次數</th>
                    <th>累積次數</th>
                    <th>相對次數</th>
                    <th>累積相對</th>
                  </tr>
                </thead>
                <tbody>${tbodyHtml}</tbody>
              </table>
            </div>
            <div class="step-actions">
              ${!allDone ? `<button type="button" class="btn btn-primary btn-sm" id="l2-check" data-kb-submit="1">檢查並更新折線圖</button>` : ''}
            </div>
            <div class="teacher-reveal-bar">
              ${!allDone ? `<button type="button" class="btn btn-accent btn-sm" id="l2-reveal">📽️ 老師一鍵展開</button>` : ''}
            </div>
            ${msg ? `<div class="step-feedback ${msg.type} show">${msg.text}</div>` : ''}
          </div>

          <div class="chart-panel">
            <div class="chart-title-bar">
              <span>📈 累積相對次數分配折線圖</span>
              <span class="card-badge badge-local">橫軸＝各組上限</span>
            </div>
            <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
              ${gridHtml}
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
              <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
              ${segsHtml}
              ${dotsHtml}
              ${xLabels}
              <text x="${W / 2 + 12}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#475569">成績上限 (分)</text>
            </svg>
          </div>
        </div>

        ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml('ch5_1_listening_lab') : ''}
      `;

      if (window.MathApp.scratchpad) window.MathApp.scratchpad.hydrate(card);

      card.querySelectorAll('.math-input.tbl').forEach((inp) => {
        inp.addEventListener('input', () => {
          blanks[inp.dataset.bk].val = inp.value;
          inp.classList.remove('wrong');
        });
      });

      const checkBtn = card.querySelector('#l2-check');
      if (checkBtn) {
        checkBtn.addEventListener('click', () => {
          let newly = 0;
          let bad = false;
          Object.keys(blanks).forEach((k) => {
            if (blanks[k].ok || !blanks[k].val.trim()) return;
            if (M().isAnswerMatch(blanks[k].val, blanks[k].ans)) {
              blanks[k].ok = true;
              newly++;
            } else {
              bad = true;
            }
          });

          if (Object.values(blanks).every((b) => b.ok)) {
            msg = { type: 'ok', text: '🎉 全部答對！累積折線圖從 (40, 0%) 完美爬升到 (100, 100%)！' };
            window.MathApp.keyboard.close();
            window.MathApp.progress.markDone('ch5_1_listening_lab');
          } else if (newly > 0) {
            msg = { type: 'ok', text: `✅ 剛答對 ${newly} 格，折線圖已即時長高！繼續完成剩下的空格！` };
            if (window.MathApp.celebrate) window.MathApp.celebrate.stepSuccess();
          } else if (bad) {
            msg = { type: 'err', text: '有數字算錯喔！提示：上一組的累積數 ＋ 這一組的次數 ＝ 這一組的累積數。' };
          } else {
            msg = { type: 'hint', text: '請點選表格裡的「?」開始填寫喔！' };
          }
          render();
        });
      }

      const revBtn = card.querySelector('#l2-reveal');
      if (revBtn) {
        revBtn.addEventListener('click', () => {
          Object.keys(blanks).forEach((k) => {
            blanks[k].val = blanks[k].ans;
            blanks[k].ok = true;
          });
          msg = { type: 'ok', text: '已展開完整累積表與折線圖。' };
          render();
        });
      }

      card.querySelector('#l2-reset').addEventListener('click', () => {
        Object.keys(blanks).forEach((k) => {
          blanks[k].val = '';
          blanks[k].ok = false;
        });
        msg = null;
        render();
      });
    }

    render();
  }

  /* ========================================================================
     觀念 3：圖表判讀探照燈（雲林縣運立定跳遠，對齊習作 P.68 題 6）
     ======================================================================== */
  function renderSec3(el) {
    el.innerHTML = `
      <div class="card" id="c5-s3-spotlight"></div>
      <div id="c5-s3-ex"></div>
    `;

    const data = [
      { x: 110, y: 0 }, { x: 120, y: 2 }, { x: 130, y: 5 }, { x: 140, y: 11 },
      { x: 150, y: 20 }, { x: 160, y: 38 }, { x: 170, y: 65 }, { x: 180, y: 83 },
      { x: 190, y: 97 }, { x: 200, y: 100 }
    ];

    let activeIdx = 3; // 預設停在 140 公分 (11%)
    const card = el.querySelector('#c5-s3-spotlight');

    function renderSpotlight() {
      const pt = data[activeIdx];
      const prevPt = activeIdx > 0 ? data[activeIdx - 1] : null;
      const groupDiff = prevPt ? pt.y - prevPt.y : 0;

      const W = 680, H = 270, padL = 50, padR = 24, padT = 24, padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xPos = (val) => padL + ((val - 110) / 90) * plotW;
      const yPos = (pct) => padT + plotH - (pct / 100) * plotH;

      let gridHtml = '';
      for (let y = 0; y <= 100; y += 20) {
        const py = yPos(y);
        gridHtml += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
        gridHtml += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="12" fill="#64748b">${y}%</text>`;
      }

      const sx = xPos(pt.x);
      const sy = yPos(pt.y);

      const polyPoints = data.map((d) => `${xPos(d.x)},${yPos(d.y)}`).join(' ');
      const dotsHtml = data
        .map((d, i) => {
          const cx = xPos(d.x);
          const cy = yPos(d.y);
          const isCur = i === activeIdx;
          return `
            <circle cx="${cx}" cy="${cy}" r="${isCur ? 8 : 5}" fill="${isCur ? '#dc2626' : '#2563eb'}" stroke="#fff" stroke-width="2" style="cursor:pointer;" data-pt-idx="${i}" />
            <text x="${cx}" y="${cy - 11}" text-anchor="middle" font-size="${isCur ? 13 : 11}" font-weight="800" fill="${isCur ? '#dc2626' : '#1e3a8a'}">${d.y}%</text>
            <text x="${cx}" y="${H - 22}" text-anchor="middle" font-size="11.5" font-weight="${isCur ? 900 : 700}" fill="${isCur ? '#dc2626' : '#334155'}">${d.x}</text>
          `;
        })
        .join('');

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">🔦 圖表判讀探照燈</span>
            <h3 class="card-title">雲林縣運八年級立定跳遠成績（累積相對次數折線圖）</h3>
          </div>
        </div>

        <div class="chart-panel">
          <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
            <!-- 探照燈左右區塊陰影 -->
            <rect x="${padL}" y="${padT}" width="${sx - padL}" height="${plotH}" fill="rgba(37, 99, 235, 0.08)" />
            <rect x="${sx}" y="${padT}" width="${W - padR - sx}" height="${plotH}" fill="rgba(217, 119, 6, 0.08)" />

            ${gridHtml}
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />

            <!-- 探照燈十字雷射線 -->
            <line x1="${sx}" y1="${padT}" x2="${sx}" y2="${H - padB}" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4" />
            <line x1="${padL}" y1="${sy}" x2="${sx}" y2="${sy}" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4" />

            <polyline fill="none" stroke="#2563eb" stroke-width="3" points="${polyPoints}" />
            ${dotsHtml}
            <text x="${W / 2 + 16}" y="${H - 4}" text-anchor="middle" font-size="12" fill="#475569">跳遠距離 (公分)</text>
          </svg>
        </div>

        <div class="spotlight-bar">
          <label for="sp-slider" style="font-weight:800; color:#1d4ed8;">🔦 移動探照燈（或直接點圖上藍點）：${pt.x} 公分</label>
          <input id="sp-slider" type="range" min="1" max="9" step="1" value="${activeIdx}" />
        </div>

        <div class="spotlight-stats">
          <div class="spotlight-pill" style="border-color:#93c5fd;">
            🔵 未滿 ${pt.x} 公分（左側藍區）
            <strong style="color:#1d4ed8;">${pt.y}％</strong>
          </div>
          <div class="spotlight-pill" style="border-color:#fcd34d;">
            🟠 ${pt.x} 公分以上（右側橘區）
            <strong style="color:#b45309;">100% − ${pt.y}% ＝ ${100 - pt.y}％</strong>
          </div>
          <div class="spotlight-pill" style="border-color:#86efac;">
            🟢 單組區間（${prevPt ? `${prevPt.x}～${pt.x}` : ''} 公分）
            <strong style="color:#15803d;">${pt.y}% − ${prevPt ? prevPt.y : 0}% ＝ ${groupDiff}％</strong>
          </div>
        </div>
      `;

      card.querySelector('#sp-slider').addEventListener('input', (e) => {
        activeIdx = Number(e.target.value);
        renderSpotlight();
      });

      card.querySelectorAll('[data-pt-idx]').forEach((c) => {
        c.addEventListener('click', () => {
          const i = Number(c.dataset.ptIdx);
          if (i >= 1) {
            activeIdx = i;
            renderSpotlight();
          }
        });
      });
    }

    renderSpotlight();

    // 判讀實戰例題
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c5-s3-ex'), {
      id: 'ch5_1_s3_ex1',
      title: '例題：會考必考四連問（搭配上方探照燈判讀！）',
      problemHtml: '請利用上方「雲林縣運立定跳遠」累積相對次數折線圖回答下列問題：',
      steps: [
        {
          title: '步驟 1：跳遠距離「未滿 140 公分」的學生占全體幾％？',
          renderBody: () => `
            <span>直接看橫軸 140 公分對應的縱坐標 ＝</span>
            <input class="math-input sm" data-field="q1" placeholder="?" />
            <span>％</span>
          `,
          fields: { q1: { accept: ['11'], answerDisplay: '11' } },
          hints: ['把上方探照燈滑到 140 公分。', '140 公分對應的高度是 11%。', '填入 11。']
        },
        {
          title: '步驟 2：跳遠距離「180 公分以上」的學生占全體幾％？',
          renderBody: () => `
            <span>100％ − (未滿 180 公分) ＝</span>
            <input class="math-input sm" data-field="q2" placeholder="?" />
            <span>％</span>
          `,
          fields: {
            q2: {
              accept: ['17'],
              answerDisplay: '17',
              diagnose: (val) => (val === '83' ? '小心陷阱！83% 是「未滿 180 公分」的人，180 公分以上要用 100% − 83% 喔！' : null)
            }
          },
          hints: ['把探照燈移到 180 公分，看到未滿 180 公分是 83%。', '180 公分以上是右側橘區：100% − 83%。', '填入 17。']
        },
        {
          title: '步驟 3：人數最多的一組是 160～170 公分，請問這組占了幾％？',
          renderBody: () => `
            <span>160～170 公分線段最陡！65％ − 38％ ＝</span>
            <input class="math-input sm" data-field="q3" placeholder="?" />
            <span>％</span>
          `,
          fields: { q3: { accept: ['27'], answerDisplay: '27' } },
          hints: ['單組的相對次數 ＝ 該組上限 − 前一組上限。', '65 − 38 = 27。', '填入 27。']
        },
        {
          title: '步驟 4（反推總人數）：若 160～170 公分共有 54 人，全年級共有幾人？',
          renderBody: () => `
            <span>總人數 × 27％ ＝ 54  ⇒  全年級共有</span>
            <input class="math-input sm" data-field="q4" placeholder="?" />
            <span>人</span>
          `,
          fields: { q4: { accept: ['200'], answerDisplay: '200' } },
          hints: ['54 人占全體的 27%，所以總人數 = 54 ÷ 27%。', '54 ÷ 0.27 = 54 × (100 / 27) = 2 × 100。', '填入 200。']
        }
      ]
    });
  }

  /* ========================================================================
     觀念 4：雙班比較（人數不同怎麼比？）＋ 會考經典迷思破解（習作 P.70）
     ======================================================================== */
  function renderSec4(el) {
    el.innerHTML = `
      <div class="card" id="c5-s4-compare"></div>
      <div class="card" id="c5-s4-myth"></div>
    `;

    mountFairCompare(el.querySelector('#c5-s4-compare'));
    mountMythBuster(el.querySelector('#c5-s4-myth'));
  }

  /** 人數不同怎麼比？次數圖 ↔ 相對次數圖一鍵切換 */
  function mountFairCompare(card) {
    let view = 'freq'; // 'freq' | 'rel'
    const labels = ['55', '65', '75', '85', '95'];
    const classA = { name: '甲班 (20人)', freq: [1, 2, 5, 7, 5], rel: [5, 10, 25, 35, 25] };
    const classB = { name: '乙班 (40人)', freq: [6, 10, 12, 8, 4], rel: [15, 25, 30, 20, 10] };

    function render() {
      const isRel = view === 'rel';
      const maxY = isRel ? 40 : 14;
      const stepY = isRel ? 10 : 2;
      const aArr = isRel ? classA.rel : classA.freq;
      const bArr = isRel ? classB.rel : classB.freq;

      const W = 580, H = 250, padL = 48, padR = 24, padT = 22, padB = 40;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xPos = (i) => padL + ((i + 0.5) / labels.length) * plotW;
      const yPos = (val) => padT + plotH - (val / maxY) * plotH;

      let grid = '';
      for (let y = 0; y <= maxY; y += stepY) {
        const py = yPos(y);
        grid += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
        grid += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="#64748b">${y}${isRel ? '%' : '人'}</text>`;
      }

      const ptsA = aArr.map((v, i) => `${xPos(i)},${yPos(v)}`).join(' ');
      const ptsB = bArr.map((v, i) => `${xPos(i)},${yPos(v)}`).join(' ');

      const dotsA = aArr.map((v, i) => `<circle cx="${xPos(i)}" cy="${yPos(v)}" r="5" fill="#1b7f6e" stroke="#fff" stroke-width="1.5" /><text x="${xPos(i)}" y="${yPos(v) - 9}" text-anchor="middle" font-size="11" font-weight="800" fill="#136053">${v}${isRel ? '%' : ''}</text>`).join('');
      const dotsB = bArr.map((v, i) => `<circle cx="${xPos(i)}" cy="${yPos(v)}" r="5" fill="#d97706" stroke="#fff" stroke-width="1.5" /><text x="${xPos(i)}" y="${yPos(v) + 16}" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">${v}${isRel ? '%' : ''}</text>`).join('');
      const xLbls = labels.map((l, i) => `<text x="${xPos(i)}" y="${H - 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">${l}分</text>`).join('');

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">⚖️ 公平比較實驗</span>
            <h3 class="card-title">甲班 20 人 vs. 乙班 40 人，怎麼比才公平？</h3>
          </div>
          <div class="choice-row">
            <button type="button" class="choice-pill ${!isRel ? 'selected' : ''}" data-vw="freq">看「次數（人數）」</button>
            <button type="button" class="choice-pill ${isRel ? 'selected' : ''}" data-vw="rel">看「相對次數（％）」</button>
          </div>
        </div>

        <div class="chart-panel">
          <div class="chart-title-bar">
            <span>${isRel ? '📊 相對次數折線圖（比例比較）' : '📊 次數折線圖（人數比較）'}</span>
            <span style="font-size:0.86rem;">
              <span style="color:#1b7f6e;">● 甲班 (20人)</span>　
              <span style="color:#d97706;">● 乙班 (40人)</span>
            </span>
          </div>
          <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
            ${grid}
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
            <polyline fill="none" stroke="#1b7f6e" stroke-width="3" points="${ptsA}" />
            <polyline fill="none" stroke="#d97706" stroke-width="3" stroke-dasharray="6 4" points="${ptsB}" />
            ${dotsA}
            ${dotsB}
            ${xLbls}
          </svg>
        </div>

        <div class="step-feedback ${isRel ? 'ok' : 'hint'} show" style="margin-top:12px;">
          ${
            !isRel
              ? '👀 看看 85 分那一組：乙班有 8 人、甲班只有 7 人，看起來好像乙班比較多？點右上角切換成「相對次數（％）」看看真相！'
              : '💡 真相大白！因為甲班只有 20 人，7 人就佔了 35％；乙班 40 人中 8 人只佔 20％。當兩組「總人數不同」時，必須用「相對次數」比較才公平！'
          }
        </div>
      `;

      card.querySelectorAll('[data-vw]').forEach((b) => {
        b.addEventListener('click', () => {
          view = b.dataset.vw;
          render();
        });
      });
    }

    render();
  }

  /** 會考經典迷思破解：累積折線在上面，成績就比較好嗎？（對齊南一習作 P.70） */
  function mountMythBuster(card) {
    const xs = [40, 50, 60, 70, 80, 90, 100];
    const classA = [0, 2, 5, 9, 17, 27, 32];   // 甲班（高分較多）
    const classB = [0, 10, 17, 23, 28, 31, 32]; // 乙班（折線在上方，低分累積快）

    let choice = null; // 'agree' | 'disagree'
    let showCut = false;

    function render() {
      const W = 580, H = 260, padL = 48, padR = 24, padT = 22, padB = 40;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xPos = (val) => padL + ((val - 40) / 60) * plotW;
      const yPos = (n) => padT + plotH - (n / 36) * plotH;

      let grid = '';
      for (let y = 0; y <= 36; y += 8) {
        const py = yPos(y);
        grid += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
        grid += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="#64748b">${y}人</text>`;
      }

      const ptsA = xs.map((x, i) => `${xPos(x)},${yPos(classA[i])}`).join(' ');
      const ptsB = xs.map((x, i) => `${xPos(x)},${yPos(classB[i])}`).join(' ');

      const dotsA = xs.map((x, i) => `<circle cx="${xPos(x)}" cy="${yPos(classA[i])}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5" /><text x="${xPos(x) + 8}" y="${yPos(classA[i]) + 14}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d4ed8">${classA[i]}</text>`).join('');
      const dotsB = xs.map((x, i) => `<circle cx="${xPos(x)}" cy="${yPos(classB[i])}" r="4.5" fill="#dc2626" stroke="#fff" stroke-width="1.5" /><text x="${xPos(x) - 6}" y="${yPos(classB[i]) - 9}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">${classB[i]}</text>`).join('');
      const xLbls = xs.map((x) => `<text x="${xPos(x)}" y="${H - 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">${x}分</text>`).join('');

      const cutX = xPos(80);

      card.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-example">🧠 會考大魔王迷思（南一習作 P.70）</span>
            <h3 class="card-title">乙班的累積折線都在甲班上面，所以乙班考得比較好？</h3>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="myth-cut">${showCut ? '隱藏' : '🔦 高亮'} 80 分切線</button>
        </div>

        <p style="margin:0 0 12px;">科學競賽甲、乙兩班各有 <strong>32 人</strong>，下圖是兩班成績的<strong>累積次數分配折線圖</strong>。小新說：「乙班的紅線整條都在甲班藍線的上方，所以乙班考得比甲班好！」你同意嗎？</p>

        <div class="chart-panel">
          <div class="chart-title-bar">
            <span>📈 甲、乙兩班累積次數分配折線圖</span>
            <span style="font-size:0.86rem;">
              <span style="color:#dc2626;">● 乙班 (紅線在上方)</span>　
              <span style="color:#2563eb;">● 甲班 (藍線在下方)</span>
            </span>
          </div>
          <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
            ${showCut ? `<rect x="${padL}" y="${padT}" width="${cutX - padL}" height="${plotH}" fill="rgba(220, 38, 38, 0.08)" />` : ''}
            ${grid}
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.8" />
            ${showCut ? `<line x1="${cutX}" y1="${padT}" x2="${cutX}" y2="${H - padB}" stroke="#0f172a" stroke-width="2.2" stroke-dasharray="5 4" />` : ''}
            <polyline fill="none" stroke="#dc2626" stroke-width="3" points="${ptsB}" />
            <polyline fill="none" stroke="#2563eb" stroke-width="3" points="${ptsA}" />
            ${dotsB}
            ${dotsA}
            ${xLbls}
          </svg>
        </div>

        <div class="choice-row" style="margin-top:14px;">
          <button type="button" class="choice-pill ${choice === 'agree' ? 'wrong' : ''}" data-myth="agree">⭕ 合理，乙班折線比較高所以考得比較好</button>
          <button type="button" class="choice-pill ${choice === 'disagree' ? 'correct' : ''}" data-myth="disagree">❌ 不合理！累積折線在上方代表低分人較多</button>
        </div>

        ${
          choice === 'agree'
            ? `<div class="step-feedback err show">⚠️ 掉進會考陷阱囉！點右上角「🔦 高亮 80 分切線」看看：在 80 分時，乙班「未滿 80 分」就已經累積 28 人了，代表 80 分以上只剩 4 人！</div>`
            : choice === 'disagree'
            ? `<div class="step-feedback ok show">🏆 太厲害了！你成功破解會考大魔王！在 80 分切線：<strong>未滿 80 分</strong>乙班有 28 人、甲班只有 17 人（相差 11 人）；換句話說，<strong>80 分以上</strong>甲班有 15 人，遠勝乙班的 4 人，其實是<strong>甲班考得比較好</strong>！</div>`
            : ''
        }
      `;

      card.querySelector('#myth-cut').addEventListener('click', () => {
        showCut = !showCut;
        render();
      });

      card.querySelectorAll('[data-myth]').forEach((btn) => {
        btn.addEventListener('click', () => {
          choice = btn.dataset.myth;
          showCut = true;
          if (choice === 'disagree') {
            window.MathApp.progress.markDone('ch5_1_myth_buster');
          }
          render();
        });
      });
    }

    render();
  }

  window.MathApp.units.ch5_1 = { mount };
})();
