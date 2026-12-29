/* ==========================================================================
   ch4_1.js — 4-1 因式分解法解一元二次方程式（Phase 3 完整互動單元）
   對齊 115 南一版 數學二上 P.156–166 與習作 P.49–52
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};
  window.MathApp.units = window.MathApp.units || {};

  const M = () => window.MathApp.math;
  let activeTab = 'sec1';

  const TABS = [
    { id: 'sec1', num: '1', label: '方程式的解與驗算機' },
    { id: 'sec2', num: '2', label: '提公因式與乘法公式' },
    { id: 'sec3', num: '3', label: '十字交乘配對盤' },
    { id: 'sec4', num: '4', label: '先移項歸零再分解' }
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
        <span class="teacher-banner-text">📽️ 老師投影模式：可點選「十字交乘配對盤」現場示範湊因數，或用「← 返回上一步」隨時介入解題。</span>
      </div>

      <div class="unit-topbar">
        <div class="unit-title-group">
          <button type="button" class="btn btn-outline btn-sm" id="btn-back-home">← 回章節首頁</button>
          <span class="unit-code">4-1</span>
          <h1>因式分解法解一元二次方程式</h1>
        </div>
      </div>

      <nav class="subtabs" aria-label="4-1 觀念切換">${tabsHtml}</nav>
      <div id="ch4-1-content"></div>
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

    const contentEl = root.querySelector('#ch4-1-content');
    if (activeTab === 'sec1') renderSec1(contentEl);
    else if (activeTab === 'sec2') renderSec2(contentEl);
    else if (activeTab === 'sec3') renderSec3(contentEl);
    else if (activeTab === 'sec4') renderSec4(contentEl);
  }

  /* ========================================================================
     觀念 1：方程式的解與「代回驗算機」（習作 P.49）
     ======================================================================== */
  function renderSec1(el) {
    el.innerHTML = `
      <div class="card" id="c41-s1-lab"></div>
      <div id="c41-s1-ex"></div>
    `;

    const { v, sup } = M();

    // 代回驗算機實驗室
    const labCard = el.querySelector('#c41-s1-lab');
    const candidates = [-1, 0, 1, 2, 3, 4];
    let picked = null;
    const foundRoots = new Set();

    function renderLab() {
      const val = picked !== null ? picked * picked - 5 * picked + 6 : null;
      const isRoot = val === 0;

      labCard.innerHTML = `
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-lab">🧪 代回驗算機</span>
            <h3 class="card-title">什麼是「方程式的解（根）」？點按鈕代進去試試看！</h3>
          </div>
          <span class="status-badge ${foundRoots.size === 2 ? 'ready' : 'planned'}">已找到 ${foundRoots.size} / 2 個根</span>
        </div>

        <div class="problem-box">
          <p class="problem-context">點擊下方數字代入 <span class="math-expr">${sup(v(), 2)} − 5${v()} + 6 = 0</span>，找出哪兩個數能讓等式剛好等於 0！</p>
          <div class="choice-row" style="margin-top:10px;">
            ${candidates
              .map(
                (n) => `
              <button type="button" class="choice-pill ${picked === n ? (isRoot ? 'correct' : 'wrong') : foundRoots.has(n) ? 'correct' : ''}" data-try-x="${n}">
                x = ${n} ${foundRoots.has(n) ? '✓' : ''}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        ${
          picked !== null
            ? `
          <div class="step-feedback ${isRoot ? 'ok' : 'err'} show">
            代入 <strong>x = ${picked}</strong>：(${picked})² − 5×(${picked}) + 6 = ${picked * picked} − ${5 * picked} + 6 = <strong>${val}</strong>
            ${isRoot ? ' ＝ 0！✅ 恭喜！這是方程式的一個根！' : ' ≠ 0，所以不是這個方程式的解。'}
          </div>
        `
            : `<div class="step-feedback hint show">💡 提示：將一個數代入方程式，如果左右兩邊相等（= 0），這個數就是它的解（根）！</div>`
        }
      `;

      labCard.querySelectorAll('[data-try-x]').forEach((btn) => {
        btn.addEventListener('click', () => {
          picked = Number(btn.dataset.tryX);
          if (picked * picked - 5 * picked + 6 === 0) {
            const wasNew = !foundRoots.has(picked);
            foundRoots.add(picked);
            if (foundRoots.size === 2 && wasNew) {
              window.MathApp.progress.markDone('ch4_1_verify_lab');
            } else if (wasNew && window.MathApp.celebrate) {
              window.MathApp.celebrate.stepSuccess();
            }
          }
          renderLab();
        });
      });
    }

    renderLab();

    // 互動例題：求未知係數 k（習作 P.49 題 2）
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c41-s1-ex'), {
      id: 'ch4_1_s1_ex1',
      title: '例題（習作 P.49）：已知一根求未知係數 k',
      context: '若 −3 是一元二次方程式 x² + kx − 6 = 0 的一根，求 k 的值。',
      problemHtml: `<span class="math-expr lg">${sup(v(), 2)} + k${v()} − 6 = 0</span>（已知 <span class="hl-a">x = −3</span> 是一根）`,
      steps: [
        {
          title: '步驟 1：將 x = −3 代入原方程式',
          renderBody: () => `
            <span class="math-expr">(−3)<sup class="math-sup">2</sup> + k(−3) − 6 = 0  ⇒</span>
            <input class="math-input sm" data-field="sq" placeholder="(-3)²" />
            <span class="math-expr">− 3k − 6 = 0</span>
          `,
          fields: {
            sq: {
              accept: ['9'],
              answerDisplay: '9',
              diagnose: (val) => (val === '-9' ? '小心！(−3)² = (−3)×(−3) = +9，負負得正喔！' : null)
            }
          },
          hints: ['計算 (−3)² 的值。', '(−3) × (−3) = 9。', '空格填 9。']
        },
        {
          title: '步驟 2：化簡並解出 k',
          renderBody: () => `
            <span class="math-expr">3 − 3k = 0  ⇒  3k = 3  ⇒  k =</span>
            <input class="math-input sm" data-field="k" placeholder="?" />
          `,
          fields: { k: { accept: ['1'], answerDisplay: '1' } },
          hints: ['9 − 6 = 3，所以 3 − 3k = 0。', '3k = 3，兩邊同除以 3。', 'k = 1。']
        }
      ]
    });
  }

  /* ========================================================================
     觀念 2：零乘積、提公因式與乘法公式（習作 P.50）
     ======================================================================== */
  function renderSec2(el) {
    el.innerHTML = `
      <div id="c41-s2-demo"></div>
      <div id="c41-s2-ex1"></div>
      <div id="c41-s2-ex2"></div>
    `;

    const { v, sup, frac } = M();

    window.MathApp.stepEngine.mountDemo(el.querySelector('#c41-s2-demo'), {
      title: '零乘積性質：解 (x − 2)(3x + 1) = 0',
      problemHtml: `<span class="math-expr lg">(${v()} − 2)(3${v()} + 1) = 0</span>`,
      steps: [
        {
          title: '步驟 1：兩個括號相乘等於 0，代表至少有一個是 0',
          tag: 'A × B = 0',
          html: `<span class="math-expr lg">${v()} − 2 = 0　或　3${v()} + 1 = 0</span>`,
          note: '就像天平開關：左邊括號等於 0，或者右邊括號等於 0，乘起來都會是 0！'
        },
        {
          title: '步驟 2：分別解出兩個一元一次方程式',
          actionLabel: '解出兩根',
          html: `<span class="math-expr lg">${v()} = 2　或　${v()} = −${frac(1, 3)}</span>`
        }
      ]
    });

    // 例題 1：提公因式 5x² - 10x = 0
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c41-s2-ex1'), {
      id: 'ch4_1_s2_ex1',
      title: '例題 1（提公因式）：解 5x² − 10x = 0',
      context: '⚠️ 重要提醒：千萬不要把等號兩邊直接除以 x，不然 x = 0 這個根會不見喔！',
      problemHtml: `<span class="math-expr lg">5${sup(v(), 2)} − 10${v()} = 0</span>`,
      steps: [
        {
          title: '步驟 1：提出公因式 5x',
          renderBody: () => `
            <span class="math-expr">5${v()}(${v()} −</span>
            <input class="math-input sm" data-field="m" placeholder="?" />
            <span class="math-expr">) = 0</span>
          `,
          fields: { m: { accept: ['2'], answerDisplay: '2' } },
          hints: ['10x 提出 5x 後剩下多少？', '10 ÷ 5 = 2。', '空格填 2。']
        },
        {
          title: '步驟 2：寫出兩個解（小的先填、大的後填）',
          renderBody: () => `
            <span class="math-expr">5${v()} = 0 或 ${v()} − 2 = 0  ⇒  ${v()} =</span>
            <input class="math-input sm" data-field="r1" placeholder="?" />
            <span>或</span>
            <input class="math-input sm" data-field="r2" placeholder="?" />
          `,
          fields: {
            r1: {
              accept: ['0'],
              answerDisplay: '0',
              diagnose: (val) => (val === '5' ? '5x = 0，兩邊同除以 5，0 ÷ 5 = 0 喔！' : null)
            },
            r2: { accept: ['2'], answerDisplay: '2' }
          },
          hints: ['5x = 0 得 x = 0；x − 2 = 0 得 x = 2。', '第一格填 0，第二格填 2。', '答案：0 與 2。']
        }
      ]
    });

    // 例題 2：乘法公式 9x² + 24x + 16 = 0
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c41-s2-ex2'), {
      id: 'ch4_1_s2_ex2',
      title: '例題 2（乘法公式）：解 9x² + 24x + 16 = 0',
      problemHtml: `<span class="math-expr lg">9${sup(v(), 2)} + 24${v()} + 16 = 0</span>`,
      steps: [
        {
          title: '步驟 1：利用和的平方公式 (a + b)² = a² + 2ab + b² 分解',
          renderBody: () => `
            <span class="math-expr">(</span>
            <input class="math-input sm" data-field="a" placeholder="?" />
            <span class="math-expr">${v()} +</span>
            <input class="math-input sm" data-field="b" placeholder="?" />
            <span class="math-expr">)<sup class="math-sup">2</sup> = 0</span>
          `,
          fields: {
            a: { accept: ['3'], answerDisplay: '3' },
            b: { accept: ['4'], answerDisplay: '4' }
          },
          hints: ['9x² = (3x)²，16 = 4²。', '檢查中間項：2 × (3x) × 4 = 24x，完全符合！', '兩格分別填 3 與 4。']
        },
        {
          title: '步驟 2：求出重根 x（以分數表示）',
          renderBody: () => `
            <span class="math-expr">3${v()} + 4 = 0  ⇒  ${v()} =</span>
            <input class="math-input sm" data-field="r" placeholder="分數" />
            <span>（重根）</span>
          `,
          fields: {
            r: {
              accept: ['-4/3'],
              answerDisplay: '-4/3',
              diagnose: (val) => (val === '4/3' ? '小心移項變號！+4 移到右邊變成 −4，再除以 3 是 −4/3 喔！' : null)
            }
          },
          hints: ['3x = −4。', '兩邊同除以 3。', '輸入 -4/3。']
        }
      ]
    });
  }

  /* ========================================================================
     觀念 3：互動「十字交乘配對盤」（習作 P.50–51）
     ======================================================================== */
  const CROSS_PROBLEMS = [
    {
      id: 'ch4_1_cross_1',
      label: '① 基礎：x² − 7x + 12 = 0',
      eqHtml: 'x<sup class="math-sup">2</sup> − 7x + 12 = 0',
      a1: 1, a2: 1, targetB: -7, targetC: 12,
      initP: -2, initQ: -6,
      roots: ['3', '4'],
      rootsDisplay: 'x = 3 或 4'
    },
    {
      id: 'ch4_1_cross_2',
      label: '② 異號：x² + 6x − 55 = 0',
      eqHtml: 'x<sup class="math-sup">2</sup> + 6x − 55 = 0',
      a1: 1, a2: 1, targetB: 6, targetC: -55,
      initP: 5, initQ: -11,
      roots: ['-11', '5'],
      rootsDisplay: 'x = −11 或 5'
    },
    {
      id: 'ch4_1_cross_3',
      label: '③ 進階：3x² + 10x − 8 = 0',
      eqHtml: '3x<sup class="math-sup">2</sup> + 10x − 8 = 0',
      a1: 3, a2: 1, targetB: 10, targetC: -8,
      initP: 2, initQ: -4,
      roots: ['-4', '2/3'],
      rootsDisplay: 'x = 2/3 或 −4'
    }
  ];

  function renderSec3(el) {
    let idx = 0;
    const states = CROSS_PROBLEMS.map((p) => ({
      p: p.initP,
      q: p.initQ,
      locked: false,
      r1: '',
      r2: '',
      done: false,
      msg: null
    }));

    function render() {
      const prob = CROSS_PROBLEMS[idx];
      const st = states[idx];
      const prodC = st.p * st.q;
      const crossSum = prob.a1 * st.q + prob.a2 * st.p;
      const cMatch = prodC === prob.targetC;
      const bMatch = crossSum === prob.targetB;
      const canLock = cMatch && bMatch;

      const signStr = (n) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
      const f1 = `(${prob.a1 === 1 ? '' : prob.a1}x ${signStr(st.p)})`;
      const f2 = `(${prob.a2 === 1 ? '' : prob.a2}x ${signStr(st.q)})`;

      el.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="card-badge badge-lab">✖️ 互動十字交乘配對盤</span>
              <h3 class="card-title">調整右邊兩個常數，湊出常數項乘積與中間一次項！</h3>
            </div>
            <div style="display:flex; gap:8px;">
              ${st.locked ? `<button type="button" class="btn btn-outline btn-sm" id="cr-prev">← 返回上一步</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" id="cr-reset">重設</button>
            </div>
          </div>

          <div class="choice-row" style="margin-bottom:14px;">
            ${CROSS_PROBLEMS.map((p, i) => `
              <button type="button" class="choice-pill ${i === idx ? 'selected' : ''}" data-pick-cr="${i}">
                ${p.label} ${window.MathApp.progress.isDone(p.id) ? '⭐' : ''}
              </button>
            `).join('')}
          </div>

          <div class="problem-box">
            <div class="problem-eq"><span class="math-expr lg">${prob.eqHtml}</span></div>
          </div>

          <!-- 十字交乘視覺配對盤 -->
          <div class="cross-board">
            <div class="cross-col">
              <div class="cross-chip fixed">${prob.a1 === 1 ? '' : prob.a1}x</div>
              <div class="cross-chip fixed">${prob.a2 === 1 ? '' : prob.a2}x</div>
            </div>

            <div class="cross-x-sign">✖</div>

            <div class="cross-col">
              <div class="cross-adjust">
                <button type="button" class="icon-btn" data-adj="p" data-d="-1" ${st.locked ? 'disabled' : ''}>−</button>
                <span class="cross-chip ${canLock ? 'ok' : ''}">${st.p >= 0 ? '+' + st.p : st.p}</span>
                <button type="button" class="icon-btn" data-adj="p" data-d="1" ${st.locked ? 'disabled' : ''}>+</button>
              </div>
              <div class="cross-adjust">
                <button type="button" class="icon-btn" data-adj="q" data-d="-1" ${st.locked ? 'disabled' : ''}>−</button>
                <span class="cross-chip ${canLock ? 'ok' : ''}">${st.q >= 0 ? '+' + st.q : st.q}</span>
                <button type="button" class="icon-btn" data-adj="q" data-d="1" ${st.locked ? 'disabled' : ''}>+</button>
              </div>
            </div>

            <div class="cross-meter">
              <div class="meter-row ${cMatch ? 'ok' : ''}">
                常數相乘：<strong>${st.p} × ${st.q} = ${prodC}</strong>（目標 ${prob.targetC}）${cMatch ? '✅' : ''}
              </div>
              <div class="meter-row ${bMatch ? 'ok' : ''}">
                交叉相加：<strong>${prob.a1 * st.q}x + ${prob.a2 * st.p}x = ${crossSum}x</strong>（目標 ${prob.targetB}x）${bMatch ? '✅' : ''}
              </div>
            </div>
          </div>

          ${
            !st.locked
              ? `
            <div class="step-actions" style="margin-top:14px;">
              <button type="button" class="btn btn-primary" id="cr-lock" ${canLock ? '' : 'disabled'}>
                ${canLock ? `🔒 湊對成功！鎖定 ${f1}${f2} = 0` : '請按 ＋ / − 調整數字直到兩項都打勾 ✅'}
              </button>
            </div>
            <div class="teacher-reveal-bar">
              <button type="button" class="btn btn-accent btn-sm" id="cr-rev-1">📽️ 老師直接配對鎖定</button>
            </div>
          `
              : `
            <div class="step-row ${st.done ? 'done' : 'active'} kb-scope" style="margin-top:14px;">
              <div class="step-header">
                <span class="step-label"><span class="step-num-dot">${st.done ? '✓' : '2'}</span>步驟 2：已分解為 ${f1}${f2} = 0，請填入兩個解（順序不拘）</span>
              </div>
              <div class="step-body">
                <span class="math-expr">x =</span>
                <input class="math-input sm ${st.done ? 'correct' : ''}" id="cr-r1" value="${st.r1}" ${st.done ? 'disabled' : ''} placeholder="根 1" />
                <span>或</span>
                <input class="math-input sm ${st.done ? 'correct' : ''}" id="cr-r2" value="${st.r2}" ${st.done ? 'disabled' : ''} placeholder="根 2" />
              </div>
              ${
                !st.done
                  ? `
                <div class="step-actions">
                  <button type="button" class="btn btn-primary btn-sm" id="cr-check-roots" data-kb-submit="1">檢查兩根</button>
                </div>
                <div class="teacher-reveal-bar">
                  <button type="button" class="btn btn-accent btn-sm" id="cr-rev-2">📽️ 老師揭曉兩根</button>
                </div>
              `
                  : ''
              }
              ${st.msg ? `<div class="step-feedback ${st.msg.type} show">${st.msg.text}</div>` : ''}
            </div>
          `
          }

          ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml(prob.id) : ''}
        </div>
      `;

      if (window.MathApp.scratchpad) window.MathApp.scratchpad.hydrate(el);

      el.querySelectorAll('[data-pick-cr]').forEach((b) => {
        b.addEventListener('click', () => {
          idx = Number(b.dataset.pickCr);
          window.MathApp.keyboard.close();
          render();
        });
      });

      el.querySelectorAll('[data-adj]').forEach((b) => {
        b.addEventListener('click', () => {
          const field = b.dataset.adj;
          st[field] += Number(b.dataset.d);
          render();
        });
      });

      const lockBtn = el.querySelector('#cr-lock');
      if (lockBtn) {
        lockBtn.addEventListener('click', () => {
          st.locked = true;
          if (window.MathApp.celebrate) window.MathApp.celebrate.stepSuccess();
          render();
        });
      }

      const rev1 = el.querySelector('#cr-rev-1');
      if (rev1) {
        rev1.addEventListener('click', () => {
          if (idx === 0) { st.p = -3; st.q = -4; }
          else if (idx === 1) { st.p = 11; st.q = -5; }
          else { st.p = -2; st.q = 4; }
          st.locked = true;
          render();
        });
      }

      const checkRoots = el.querySelector('#cr-check-roots');
      if (checkRoots) {
        checkRoots.addEventListener('click', () => {
          st.r1 = el.querySelector('#cr-r1').value;
          st.r2 = el.querySelector('#cr-r2').value;
          const [t1, t2] = prob.roots;
          const matchDirect = M().isAnswerMatch(st.r1, t1) && M().isAnswerMatch(st.r2, t2);
          const matchSwap = M().isAnswerMatch(st.r1, t2) && M().isAnswerMatch(st.r2, t1);

          if (matchDirect || matchSwap) {
            st.done = true;
            st.msg = { type: 'ok', text: `🎉 完全正確！兩根為 ${prob.rootsDisplay}！` };
            window.MathApp.keyboard.close();
            window.MathApp.progress.markDone(prob.id);
          } else {
            st.msg = { type: 'err', text: `再檢查一下正負號喔！讓 ${f1} = 0 以及 ${f2} = 0，分別解出 x。` };
          }
          render();
        });
      }

      const rev2 = el.querySelector('#cr-rev-2');
      if (rev2) {
        rev2.addEventListener('click', () => {
          st.r1 = prob.roots[0];
          st.r2 = prob.roots[1];
          st.done = true;
          st.msg = { type: 'ok', text: `解答：${prob.rootsDisplay}` };
          render();
        });
      }

      const prevBtn = el.querySelector('#cr-prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (st.done) { st.done = false; st.msg = null; }
          else { st.locked = false; }
          render();
        });
      }

      el.querySelector('#cr-reset').addEventListener('click', () => {
        states[idx] = { p: prob.initP, q: prob.initQ, locked: false, r1: '', r2: '', done: false, msg: null };
        render();
      });
    }

    render();
  }

  /* ========================================================================
     觀念 4：「先歸零！」移項變號再分解（習作 P.51）
     ======================================================================== */
  function renderSec4(el) {
    el.innerHTML = `
      <div id="c41-s4-demo"></div>
      <div id="c41-s4-ex1"></div>
      <div id="c41-s4-ex2"></div>
    `;

    const { v, sup } = M();

    window.MathApp.stepEngine.mountDemo(el.querySelector('#c41-s4-demo'), {
      title: '右邊不是 0 怎麼辦？先移項歸零！解 x² + 3x = 10',
      problemHtml: `<span class="math-expr lg">${sup(v(), 2)} + 3${v()} = <span class="hl-c">10</span></span>`,
      steps: [
        {
          title: '步驟 1：把右邊的 +10 移到左邊翻面變 −10',
          tag: '先歸零！',
          html: `<span class="math-expr lg">${sup(v(), 2)} + 3${v()} <span class="hl-neg">− 10</span> = 0</span>`,
          note: '一定要先讓等號右邊變成 0，才能用「A × B = 0」的性質！'
        },
        {
          title: '步驟 2：十字交乘因式分解',
          actionLabel: '分解成 (x + 5)(x − 2) = 0',
          html: `<span class="math-expr lg">(${v()} + 5)(${v()} − 2) = 0</span>`
        },
        {
          title: '步驟 3：寫出兩個解',
          actionLabel: '求出兩根',
          html: `<span class="math-expr lg">${v()} = −5　或　${v()} = 2</span>`
        }
      ]
    });

    // 例題 1：(x + 3)² = 4(x + 3)（經典陷阱題！）
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c41-s4-ex1'), {
      id: 'ch4_1_s4_ex1',
      title: '例題 1（經典防呆）：解 (x + 3)² = 4(x + 3)',
      context: '⚠️ 陷阱警告：不能兩邊直接約掉 (x + 3)！請先移項到左邊再提公因式！',
      problemHtml: `<span class="math-expr lg">(${v()} + 3)<sup class="math-sup">2</sup> = 4(${v()} + 3)</span>`,
      steps: [
        {
          title: '步驟 1：全部移到等號左邊並提出公因式 (x + 3)',
          renderBody: () => `
            <span class="math-expr">(${v()} + 3)[(${v()} + 3) − 4] = 0  ⇒  (${v()} + 3)(${v()} −</span>
            <input class="math-input sm" data-field="k" placeholder="?" />
            <span class="math-expr">) = 0</span>
          `,
          fields: { k: { accept: ['1'], answerDisplay: '1' } },
          hints: ['先算中括號裡面：(x + 3) − 4。', '3 − 4 = −1，所以變成 (x − 1)。', '空格填 1。']
        },
        {
          title: '步驟 2：寫出兩個解（小的先填、大的後填）',
          renderBody: () => `
            <span class="math-expr">${v()} =</span>
            <input class="math-input sm" data-field="r1" placeholder="?" />
            <span>或</span>
            <input class="math-input sm" data-field="r2" placeholder="?" />
          `,
          fields: {
            r1: { accept: ['-3'], answerDisplay: '-3' },
            r2: { accept: ['1'], answerDisplay: '1' }
          },
          hints: ['x + 3 = 0 得 x = −3；x − 1 = 0 得 x = 1。', '如果剛剛直接約掉 (x+3)，就會漏掉 −3 這個根！', '分別填 -3 與 1。']
        }
      ]
    });

    // 例題 2：(x - 3)(x - 4) = 2
    window.MathApp.stepEngine.mountGuidedExample(el.querySelector('#c41-s4-ex2'), {
      id: 'ch4_1_s4_ex2',
      title: '例題 2（展開再整理）：解 (x − 3)(x − 4) = 2',
      problemHtml: `<span class="math-expr lg">(${v()} − 3)(${v()} − 4) = 2</span>`,
      steps: [
        {
          title: '步驟 1：展開左邊並把 2 移到左邊歸零',
          renderBody: () => `
            <span class="math-expr">${sup(v(), 2)} − 7${v()} + 12 − 2 = 0  ⇒  ${sup(v(), 2)} − 7${v()} +</span>
            <input class="math-input sm" data-field="c" placeholder="?" />
            <span class="math-expr">= 0</span>
          `,
          fields: { c: { accept: ['10'], answerDisplay: '10' } },
          hints: ['12 − 2 = 10。', '整理成 x² − 7x + 10 = 0。', '空格填 10。']
        },
        {
          title: '步驟 2：十字交乘並求出兩根（小的先填、大的後填）',
          renderBody: () => `
            <span class="math-expr">(${v()} − 2)(${v()} − 5) = 0  ⇒  ${v()} =</span>
            <input class="math-input sm" data-field="r1" placeholder="?" />
            <span>或</span>
            <input class="math-input sm" data-field="r2" placeholder="?" />
          `,
          fields: {
            r1: { accept: ['2'], answerDisplay: '2' },
            r2: { accept: ['5'], answerDisplay: '5' }
          },
          hints: ['x − 2 = 0 或 x − 5 = 0。', '兩根為 2 與 5。', '分別填 2 與 5。']
        }
      ]
    });
  }

  window.MathApp.units.ch4_1 = { mount };
})();
