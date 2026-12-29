/* ==========================================================================
   quiz.js — 第四、五章「小考測驗模式」（22 題驗算題庫 + 計時 + 錯題重練 + 成績單存圖）
   註冊：window.MathApp.units.quiz = { mount, cleanup }
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};
  window.MathApp.units = window.MathApp.units || {};

  const M = () => window.MathApp.math;
  const HISTORY_KEY = 'yunlin_math8_quiz_history_v1';

  /* 雙班累積次數折線圖（供 5-1 第 5 題內嵌使用） */
  function buildMythMiniSvg() {
    const xs = [40, 50, 60, 70, 80, 90, 100];
    const classA = [0, 2, 5, 8, 15, 25, 30];   // 甲班（藍線在下，高分群較多）
    const classB = [0, 9, 16, 22, 27, 29, 30]; // 乙班（紅線在上，低分累積快）
    const W = 480, H = 210, padL = 44, padR = 20, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xPos = (v) => padL + ((v - 40) / 60) * plotW;
    const yPos = (n) => padT + plotH - (n / 32) * plotH;

    let grid = '';
    for (let y = 0; y <= 30; y += 10) {
      const py = yPos(y);
      grid += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e5e7eb" stroke-width="1" />`;
      grid += `<text x="${padL - 6}" y="${py + 4}" text-anchor="end" font-size="11" fill="#64748b">${y}</text>`;
    }
    const ptsA = xs.map((x, i) => `${xPos(x)},${yPos(classA[i])}`).join(' ');
    const ptsB = xs.map((x, i) => `${xPos(x)},${yPos(classB[i])}`).join(' ');
    const dotsA = xs.map((x, i) => `<circle cx="${xPos(x)}" cy="${yPos(classA[i])}" r="4" fill="#2563eb" stroke="#fff" stroke-width="1.5" />`).join('');
    const dotsB = xs.map((x, i) => `<circle cx="${xPos(x)}" cy="${yPos(classB[i])}" r="4" fill="#dc2626" stroke="#fff" stroke-width="1.5" />`).join('');
    const xLbls = xs.map((x) => `<text x="${xPos(x)}" y="${H - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${x}</text>`).join('');

    return `
      <div class="quiz-svg-box">
        <div class="quiz-svg-legend">
          <span style="color:#dc2626;">● 乙班（30人，紅線在上方）</span>
          <span style="color:#2563eb;">● 甲班（30人，藍線在下方）</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="甲乙兩班累積次數折線圖">
          ${grid}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.6" />
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.6" />
          <polyline fill="none" stroke="#dc2626" stroke-width="2.8" points="${ptsB}" />
          <polyline fill="none" stroke="#2563eb" stroke-width="2.8" points="${ptsA}" />
          ${dotsB}${dotsA}${xLbls}
          <text x="${W / 2 + 12}" y="${H - 2}" text-anchor="middle" font-size="10.5" fill="#475569">成績上限 (分)</text>
        </svg>
      </div>
    `;
  }

  /* 內建 22 題驗算無誤題庫 */
  const QUIZ_BANK = [
    /* -------- 4-1 因式分解法（6 題） -------- */
    {
      id: 'q41_1',
      unit: '4-1',
      type: 'choice',
      promptHtml: '下列何者是一元二次方程式 <span class="math-expr">(<em>x</em> − 2)(<em>x</em> + 3) = 0</span> 的解？',
      options: [
        { text: 'x = 2 或 −3', isCorrect: true },
        { text: 'x = −2 或 3', isCorrect: false },
        { text: 'x = 2 或 3', isCorrect: false },
        { text: 'x = −2 或 −3', isCorrect: false }
      ],
      answerDisplay: 'x = 2 或 −3',
      explanation: '由零乘積性質，x − 2 = 0 或 x + 3 = 0，因此 x = 2 或 x = −3。'
    },
    {
      id: 'q41_2',
      unit: '4-1',
      type: 'input',
      promptHtml: '若 <span class="math-expr">−2</span> 是 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> + <em>kx</em> − 10 = 0</span> 的一根，則 <span class="math-expr"><em>k</em> =</span> ？',
      placeholder: '輸入整數',
      accept: ['-3'],
      answerDisplay: '-3',
      explanation: '將 x = −2 代入原式：(−2)² + k(−2) − 10 = 0 ⇒ 4 − 2k − 10 = 0 ⇒ −2k = 6 ⇒ k = −3。'
    },
    {
      id: 'q41_3',
      unit: '4-1',
      type: 'choice',
      promptHtml: '解方程式 <span class="math-expr">3<em>x</em><sup class="math-sup">2</sup> − 12<em>x</em> = 0</span>，其解為何？',
      options: [
        { text: 'x = 0 或 4', isCorrect: true },
        { text: 'x = 4（僅一根）', isCorrect: false },
        { text: 'x = 0 或 −4', isCorrect: false },
        { text: 'x = 3 或 4', isCorrect: false }
      ],
      answerDisplay: 'x = 0 或 4',
      explanation: '提出公因式 3x 得 3x(x − 4) = 0，故 x = 0 或 x = 4。切記不可直接兩邊除以 x，以免漏掉 x = 0。'
    },
    {
      id: 'q41_4',
      unit: '4-1',
      type: 'choice',
      promptHtml: '解方程式 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> − 9<em>x</em> + 20 = 0</span>，兩根為何？',
      options: [
        { text: '4 與 5', isCorrect: true },
        { text: '−4 與 −5', isCorrect: false },
        { text: '2 與 10', isCorrect: false },
        { text: '−2 與 10', isCorrect: false }
      ],
      answerDisplay: '4 與 5',
      explanation: '十字交乘因式分解：(−4) × (−5) = 20 且 (−4) + (−5) = −9，故 (x − 4)(x − 5) = 0 ⇒ x = 4 或 5。'
    },
    {
      id: 'q41_5',
      unit: '4-1',
      type: 'input',
      promptHtml: '解方程式 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> + 2<em>x</em> = 15</span>，其中<strong>較大的根</strong>為何？',
      placeholder: '輸入較大根',
      accept: ['3'],
      answerDisplay: '3',
      explanation: '先移項歸零：x² + 2x − 15 = 0 ⇒ (x + 5)(x − 3) = 0 ⇒ x = −5 或 3，較大的根為 3。'
    },
    {
      id: 'q41_6',
      unit: '4-1',
      type: 'choice',
      promptHtml: '關於方程式 <span class="math-expr">(<em>x</em> − 1)(2<em>x</em> + 3) = (<em>x</em> − 1)(<em>x</em> + 5)</span> 的解，何者正確？',
      options: [
        { text: '有兩根，分別為 1 與 2', isCorrect: true },
        { text: '只有一根 x = 2', isCorrect: false },
        { text: '只有一根 x = 1', isCorrect: false },
        { text: '有兩根，分別為 −1 與 2', isCorrect: false }
      ],
      answerDisplay: '有兩根，分別為 1 與 2',
      explanation: '移項提出公因式 (x − 1)：(x − 1)[(2x + 3) − (x + 5)] = 0 ⇒ (x − 1)(x − 2) = 0，故兩根為 1 與 2。'
    },

    /* -------- 4-2 配方法與公式解（6 題） -------- */
    {
      id: 'q42_1',
      unit: '4-2',
      type: 'choice',
      promptHtml: '解 <span class="math-expr">(<em>x</em> − 4)<sup class="math-sup">2</sup> = 11</span>，則 <span class="math-expr"><em>x</em> =</span> ？',
      options: [
        { text: '4 ± √11', isCorrect: true },
        { text: '−4 ± √11', isCorrect: false },
        { text: '4 + √11', isCorrect: false },
        { text: '±4 + √11', isCorrect: false }
      ],
      answerDisplay: '4 ± √11',
      explanation: '兩邊開平方根得 x − 4 = ±√11，再將 −4 移項到右邊變 +4，得到 x = 4 ± √11。'
    },
    {
      id: 'q42_2',
      unit: '4-2',
      type: 'input',
      promptHtml: '若 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> + 12<em>x</em> + <em>k</em></span> 為一完全平方式，則 <span class="math-expr"><em>k</em> =</span> ？',
      placeholder: '輸入整數',
      accept: ['36'],
      answerDisplay: '36',
      explanation: '配成完全平方式時，常數項為「一次項係數一半的平方」：(12 ÷ 2)² = 6² = 36。'
    },
    {
      id: 'q42_3',
      unit: '4-2',
      type: 'input',
      promptHtml: '若 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> − 7<em>x</em> + <em>k</em> = (<em>x</em> − <span class="math-frac"><span class="math-frac-num">7</span><span class="math-frac-den">2</span></span>)<sup class="math-sup">2</sup></span>，則 <span class="math-expr"><em>k</em> =</span> ？（可用分數如 9/4 或小數）',
      placeholder: '例: 49/4',
      accept: ['49/4', '12.25'],
      answerDisplay: '49/4 (12.25)',
      explanation: 'k = (7/2)² = 49/4 = 12.25。'
    },
    {
      id: 'q42_4',
      unit: '4-2',
      type: 'choice',
      promptHtml: '利用判別式 <span class="math-expr"><em>b</em><sup class="math-sup">2</sup> − 4<em>ac</em></span> 判斷 <span class="math-expr">2<em>x</em><sup class="math-sup">2</sup> − 3<em>x</em> + 5 = 0</span> 解的情形？',
      options: [
        { text: '無實數解', isCorrect: true },
        { text: '有兩相異實根', isCorrect: false },
        { text: '有重根（兩相等實根）', isCorrect: false },
        { text: '無法判斷', isCorrect: false }
      ],
      answerDisplay: '無實數解',
      explanation: 'a = 2、b = −3、c = 5，判別式 D = (−3)² − 4(2)(5) = 9 − 40 = −31 < 0，故無實數解。'
    },
    {
      id: 'q42_5',
      unit: '4-2',
      type: 'choice',
      promptHtml: '若 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> − 6<em>x</em> + <em>m</em> = 0</span> 有重根，則 <span class="math-expr"><em>m</em> =</span> ？',
      options: [
        { text: '9', isCorrect: true },
        { text: '−9', isCorrect: false },
        { text: '6', isCorrect: false },
        { text: '36', isCorrect: false }
      ],
      answerDisplay: '9',
      explanation: '有重根表示判別式 b² − 4ac = 0：(−6)² − 4(1)(m) = 0 ⇒ 36 − 4m = 0 ⇒ m = 9。'
    },
    {
      id: 'q42_6',
      unit: '4-2',
      type: 'input',
      promptHtml: '以公式解求 <span class="math-expr"><em>x</em><sup class="math-sup">2</sup> − 5<em>x</em> + 2 = 0</span> 時，判別式 <span class="math-expr"><em>b</em><sup class="math-sup">2</sup> − 4<em>ac</em> =</span> ？',
      placeholder: '輸入整數',
      accept: ['17'],
      answerDisplay: '17',
      explanation: 'a = 1、b = −5、c = 2，所以 b² − 4ac = (−5)² − 4 × 1 × 2 = 25 − 8 = 17。'
    },

    /* -------- 4-3 應用問題（5 題，雲林在地情境） -------- */
    {
      id: 'q43_1',
      unit: '4-3',
      type: 'input',
      promptHtml: '【西螺高麗菜園】長 15m、寬 10m 的菜園開闢一橫一豎等寬 <span class="math-expr"><em>x</em></span> 公尺的十字步道，剩餘面積 104 m²，求路寬 <span class="math-expr"><em>x</em> =</span> ？公尺',
      placeholder: '公尺',
      accept: ['2'],
      answerDisplay: '2',
      explanation: '平移合併後 (15 − x)(10 − x) = 104 ⇒ x² − 25x + 46 = 0 ⇒ (x − 2)(x − 23) = 0。因 23 > 10 不合，故路寬為 2 公尺。'
    },
    {
      id: 'q43_2',
      unit: '4-3',
      type: 'input',
      promptHtml: '【斗六文旦苗圃】邊長 <span class="math-expr"><em>x</em></span> 公尺的正方形苗圃，一邊加長 4 公尺後面積為 45 m²，原邊長 <span class="math-expr"><em>x</em> =</span> ？公尺',
      placeholder: '公尺',
      accept: ['5'],
      answerDisplay: '5',
      explanation: 'x(x + 4) = 45 ⇒ x² + 4x − 45 = 0 ⇒ (x + 9)(x − 5) = 0。邊長必為正數，故原邊長為 5 公尺。'
    },
    {
      id: 'q43_3',
      unit: '4-3',
      type: 'choice',
      promptHtml: '【雲林校慶拔河賽】八年級各班進行單循環賽（每兩班比一場）共比 15 場，請問共有幾班？',
      options: [
        { text: '6 班', isCorrect: true },
        { text: '5 班', isCorrect: false },
        { text: '7 班', isCorrect: false },
        { text: '8 班', isCorrect: false }
      ],
      answerDisplay: '6 班',
      explanation: '設有 x 班，x(x − 1)/2 = 15 ⇒ x² − x − 30 = 0 ⇒ (x − 6)(x + 5) = 0，故共有 6 班。'
    },
    {
      id: 'q43_4',
      unit: '4-3',
      type: 'input',
      promptHtml: '兩個連續正整數的乘積為 72，其中<strong>較小的數</strong>是多少？',
      placeholder: '輸入正整數',
      accept: ['8'],
      answerDisplay: '8',
      explanation: '設兩數為 x 與 x + 1，則 x(x + 1) = 72 ⇒ x² + x − 72 = 0 ⇒ (x + 9)(x − 8) = 0，正整數取 x = 8（8 × 9 = 72）。'
    },
    {
      id: 'q43_5',
      unit: '4-3',
      type: 'choice',
      promptHtml: '【古坑咖啡禮盒】長 20cm、寬 14cm 紙板四角各剪去邊長 <span class="math-expr"><em>x</em></span> cm 正方形折成無蓋盒，底面積為 72 cm²，何者列式正確？',
      options: [
        { text: '(20 − 2x)(14 − 2x) = 72', isCorrect: true },
        { text: '(20 − x)(14 − x) = 72', isCorrect: false },
        { text: '20 × 14 − 4x² = 72', isCorrect: false },
        { text: '(20 − 2x)(14 − x) = 72', isCorrect: false }
      ],
      answerDisplay: '(20 − 2x)(14 − 2x) = 72',
      explanation: '長邊左右兩側各剪去 x，底長為 20 − 2x；寬邊上下兩側各剪去 x，底寬為 14 − 2x，故底面積為 (20 − 2x)(14 − 2x) = 72。'
    },

    /* -------- 5-1 相對與累積次數分配圖表（5 題） -------- */
    {
      id: 'q51_1',
      unit: '5-1',
      type: 'input',
      promptHtml: '【斗六文旦】抽樣 50 顆文旦，600～700g 有 18 顆，該組相對次數為幾<strong>％</strong>？（只要填數字）',
      placeholder: '例: 36',
      accept: ['36'],
      answerDisplay: '36',
      explanation: '相對次數 = (18 ÷ 50) × 100% = 36%。'
    },
    {
      id: 'q51_2',
      unit: '5-1',
      type: 'choice',
      promptHtml: '繪製「累積相對次數分配折線圖」時，橫坐標應取各組的哪個位置？',
      options: [
        { text: '各組的組上限', isCorrect: true },
        { text: '各組的組中點', isCorrect: false },
        { text: '各組的組下限', isCorrect: false },
        { text: '各組的組距', isCorrect: false }
      ],
      answerDisplay: '各組的組上限',
      explanation: '累積（相對）次數代表「未滿該組上限」的累計值，因此橫坐標要描在各組的組上限；相對次數折線圖才是描組中點。'
    },
    {
      id: 'q51_3',
      unit: '5-1',
      type: 'input',
      promptHtml: '某班 40 人段考累積相對次數折線圖中，80 分對應高度為 75％，則「<strong>80 分以上</strong>」有幾人？',
      placeholder: '輸入人數',
      accept: ['10'],
      answerDisplay: '10',
      explanation: '80 分以上占 100% − 75% = 25%，故人數為 40 × 25% = 10 人。'
    },
    {
      id: 'q51_4',
      unit: '5-1',
      type: 'choice',
      promptHtml: '甲班 20 人、乙班 40 人比較段考高分群比例分布，用哪種圖表最公平？',
      options: [
        { text: '相對次數分配折線圖', isCorrect: true },
        { text: '次數分配直方圖', isCorrect: false },
        { text: '累積次數分配折線圖', isCorrect: false },
        { text: '次數分配表', isCorrect: false }
      ],
      answerDisplay: '相對次數分配折線圖',
      explanation: '當兩組資料的總次數（總人數）不相同時，應換算成百分比，使用「相對次數分配折線圖」比較才公平。'
    },
    {
      id: 'q51_5',
      unit: '5-1',
      type: 'choice',
      promptHtml: '下圖為甲、乙兩班（各 30 人）某次數學測驗的累積次數分配折線圖，請問下列敘述何者正確？',
      extraHtml: buildMythMiniSvg,
      options: [
        { text: '甲班整體成績表現較乙班好', isCorrect: true },
        { text: '乙班整體成績表現較甲班好', isCorrect: false },
        { text: '兩班各分數人數完全相同', isCorrect: false },
        { text: '無法從圖中比較', isCorrect: false }
      ],
      answerDisplay: '甲班整體成績表現較乙班好',
      explanation: '乙班紅線在甲班藍線上方，代表乙班在低分區就累積較多人（例如未滿 80 分乙班 27 人、甲班 15 人）；高分群甲班較多，所以甲班表現較好！'
    }
  ];

  const SCOPE_META = [
    { id: 'all', label: '第四、五章綜合段考模擬', desc: '涵蓋 4-1 ～ 5-1 全範圍混題' },
    { id: '4-1', label: '4-1 因式分解法', desc: '驗算、提公因式、十字交乘、移項歸零' },
    { id: '4-2', label: '4-2 配方法與公式解', desc: '平方根、配完全平方、判別式與公式' },
    { id: '4-3', label: '4-3 應用問題（在地題）', desc: '西螺菜園、斗六文旦、古坑禮盒、拔河賽' },
    { id: '5-1', label: '5-1 統計圖表', desc: '相對次數、累積圖表與雙班判讀迷思' }
  ];

  /* 狀態管理 */
  let rootEl = null;
  let phase = 'setup'; // 'setup' | 'taking' | 'result'
  let cfg = {
    scope: 'all',
    count: 8,
    timed: true,
    studentName: ''
  };
  let session = null;
  let timerId = null;
  let confirmSubmitOpen = false;
  let lastResult = null;

  /* 工具函式 */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function getScopeLabel(scopeId) {
    if (scopeId === 'retry') return '錯題補強測驗';
    const found = SCOPE_META.find((s) => s.id === scopeId);
    return found ? found.label : scopeId;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistoryRecord(rec) {
    try {
      const list = loadHistory();
      list.unshift(rec);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (_) {}
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!session || !session.timed) return;
    timerId = setInterval(() => {
      if (phase !== 'taking' || !session) {
        stopTimer();
        return;
      }
      session.elapsedSec = Math.floor((Date.now() - session.startedAt) / 1000);
      const el = document.getElementById('quiz-timer-val');
      if (el) el.textContent = formatTime(session.elapsedSec);
    }, 500);
  }

  function cleanup() {
    stopTimer();
    if (window.MathApp.keyboard) window.MathApp.keyboard.close();
  }

  function prepareQuestions(pool, count) {
    const chosen = shuffle(pool).slice(0, Math.min(count, pool.length));
    return chosen.map((q) => ({
      ...q,
      shuffledOptions: q.type === 'choice' ? shuffle(q.options) : null
    }));
  }

  function startNewSession(customPool, customScopeLabelId) {
    const scope = customScopeLabelId || cfg.scope;
    const pool = customPool || (scope === 'all' ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.unit === scope));
    const questions = customPool ? prepareQuestions(customPool, customPool.length) : prepareQuestions(pool, cfg.count);

    session = {
      scope,
      timed: cfg.timed,
      studentName: cfg.studentName.trim(),
      questions,
      answers: questions.map(() => ''),
      currentIdx: 0,
      startedAt: Date.now(),
      elapsedSec: 0
    };
    confirmSubmitOpen = false;
    phase = 'taking';
    startTimer();
    render();
  }

  function isAnswered(ans) {
    return ans !== null && ans !== undefined && String(ans).trim() !== '';
  }

  function evaluateSession() {
    stopTimer();
    if (window.MathApp.keyboard) window.MathApp.keyboard.close();

    session.elapsedSec = Math.floor((Date.now() - session.startedAt) / 1000);

    const details = session.questions.map((q, idx) => {
      const userAns = session.answers[idx];
      let isCorrect = false;
      let userDisplay = isAnswered(userAns) ? String(userAns) : '（未作答）';

      if (q.type === 'choice') {
        const pickedOpt = q.shuffledOptions[Number(userAns)];
        if (isAnswered(userAns) && pickedOpt) {
          userDisplay = pickedOpt.text;
          isCorrect = Boolean(pickedOpt.isCorrect);
        }
      } else {
        isCorrect = M().isAnswerMatch(userAns, q.accept, true);
      }

      return { q, userAns, userDisplay, isCorrect };
    });

    const total = details.length;
    const correctCount = details.filter((d) => d.isCorrect).length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const wrongQuestions = details.filter((d) => !d.isCorrect).map((d) => d.q);

    lastResult = {
      scope: session.scope,
      scopeLabel: getScopeLabel(session.scope),
      studentName: session.studentName,
      timed: session.timed,
      elapsedSec: session.elapsedSec,
      total,
      correctCount,
      score,
      details,
      wrongQuestions,
      dateStr: new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' })
    };

    saveHistoryRecord({
      date: lastResult.dateStr,
      scopeLabel: lastResult.scopeLabel,
      score,
      correctCount,
      total,
      elapsedSec: session.elapsedSec,
      timed: session.timed
    });

    phase = 'result';
    render();

    // 80 分以上觸發強化版彩帶煙火與勝利音效；每個範圍首次達標記 1 顆星（避免無限洗星）
    if (score >= 80) {
      const badgeId = `quiz_pass_${session.scope}`;
      const isNew = !window.MathApp.progress.isDone(badgeId);
      if (isNew) {
        const data = window.MathApp.progress.load();
        if (!data.doneIds.includes(badgeId)) {
          data.doneIds.push(badgeId);
          window.MathApp.progress.save(data);
          const starEl = document.getElementById('global-stars');
          if (starEl) starEl.textContent = data.doneIds.length;
        }
      }
      if (window.MathApp.celebrate) {
        window.MathApp.celebrate.problemVictory(isNew, window.MathApp.progress.count());
      }
    }
  }

  function downloadScoreCard() {
    if (!lastResult) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    // 背景漸層
    const bg = ctx.createLinearGradient(0, 0, 900, 540);
    bg.addColorStop(0, '#f7f4ec');
    bg.addColorStop(1, '#e6f4ef');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 540);

    // 外框
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1b7f6e';
    ctx.lineWidth = 6;
    roundRect(ctx, 36, 36, 828, 468, 24);
    ctx.fill();
    ctx.stroke();

    // 頂部色帶
    ctx.fillStyle = '#1b7f6e';
    roundRect(ctx, 36, 36, 828, 92, 20);
    ctx.fill();
    ctx.fillRect(36, 98, 828, 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('雲林八年級數學互動教室 — 小考成績單', 450, 92);

    // 分級徽章
    const tier = getTier(lastResult.score);
    ctx.font = 'bold 54px "Microsoft JhengHei", sans-serif';
    ctx.fillText(tier.emoji, 450, 198);

    // 分數
    ctx.fillStyle = tier.color;
    ctx.font = 'bold 88px "Microsoft JhengHei", sans-serif';
    ctx.fillText(`${lastResult.score} 分`, 450, 290);

    ctx.fillStyle = '#1f2a2e';
    ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
    ctx.fillText(tier.label, 450, 336);

    // 詳細資訊列
    ctx.fillStyle = '#f5f1e6';
    roundRect(ctx, 84, 368, 732, 92, 14);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 21px "Microsoft JhengHei", sans-serif';
    const nameTxt = lastResult.studentName || '未填寫姓名';
    ctx.fillText(`姓名／座號：${nameTxt}`, 114, 405);
    ctx.fillText(`測驗日期：${lastResult.dateStr}`, 510, 405);
    ctx.fillText(`測驗範圍：${lastResult.scopeLabel}`, 114, 440);
    const timeTxt = lastResult.timed ? formatTime(lastResult.elapsedSec) : '不限時';
    ctx.fillText(`答對 ${lastResult.correctCount}/${lastResult.total} 題｜耗時 ${timeTxt}`, 510, 440);

    const a = document.createElement('a');
    a.download = `數學小考成績單_${lastResult.dateStr.replace(/\//g, '')}_${lastResult.score}分.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    if (window.MathApp.showToast) window.MathApp.showToast('📷 成績單圖片已下載！', 'success');
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function getTier(score) {
    if (score >= 90) return { emoji: '🏆', label: '太神啦！數感大師等級！', color: '#d97706' };
    if (score >= 75) return { emoji: '🌟', label: '表現超棒！穩穩掌握核心觀念！', color: '#1b7f6e' };
    if (score >= 60) return { emoji: '💪', label: '順利及格！再把錯題訂正一次更強！', color: '#2563eb' };
    return { emoji: '🌱', label: '沒關係！點「只重練錯題」慢慢升級！', color: '#7c3aed' };
  }

  /* 渲染主控 */
  function render() {
    if (!rootEl) return;
    if (phase === 'setup') renderSetup();
    else if (phase === 'taking') renderTaking();
    else renderResult();
  }

  function renderSetup() {
    const poolLen = cfg.scope === 'all' ? QUIZ_BANK.length : QUIZ_BANK.filter((q) => q.unit === cfg.scope).length;
    const actualCount = Math.min(cfg.count, poolLen);
    const history = loadHistory();

    rootEl.innerHTML = `
      <div class="unit-topbar">
        <div class="unit-title-group">
          <button type="button" class="btn btn-outline btn-sm" id="quiz-back-home">← 回章節首頁</button>
          <span class="unit-code" style="background:#fef3c7; color:#b45309;">小考</span>
          <h1>第四、五章 隨堂小考測驗中心</h1>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-example">🎯 步驟 1</span>
            <h3 class="card-title">選擇測驗範圍（目前共 ${QUIZ_BANK.length} 題精選題庫）</h3>
          </div>
        </div>
        <div class="quiz-opt-grid">
          ${SCOPE_META.map((s) => {
            const cnt = s.id === 'all' ? QUIZ_BANK.length : QUIZ_BANK.filter((q) => q.unit === s.id).length;
            return `
              <button type="button" class="quiz-scope-card ${cfg.scope === s.id ? 'selected' : ''}" data-scope="${s.id}">
                <div class="quiz-scope-top">
                  <strong>${s.label}</strong>
                  <span class="quiz-scope-cnt">${cnt} 題</span>
                </div>
                <span class="quiz-scope-desc">${s.desc}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-demo">⚙️ 步驟 2</span>
            <h3 class="card-title">設定題數、計時與姓名</h3>
          </div>
        </div>

        <div class="quiz-settings-row">
          <div>
            <div class="quiz-setting-label">抽題題數</div>
            <div class="choice-row">
              ${[5, 8, 10]
                .map((n) => `
                <button type="button" class="choice-pill ${cfg.count === n ? 'selected' : ''}" data-count="${n}">
                  ${n} 題
                </button>
              `)
                .join('')}
            </div>
            ${actualCount < cfg.count ? `<div class="quiz-setting-note">此範圍題庫共 ${poolLen} 題，將自動出 ${actualCount} 題。</div>` : ''}
          </div>

          <div>
            <div class="quiz-setting-label">計時碼錶</div>
            <div class="choice-row">
              <button type="button" class="choice-pill ${cfg.timed ? 'selected' : ''}" data-timed="1">⏱️ 開啟計時</button>
              <button type="button" class="choice-pill ${!cfg.timed ? 'selected' : ''}" data-timed="0">☕ 不限時</button>
            </div>
          </div>

          <div>
            <label class="quiz-setting-label" for="quiz-name-input">姓名／座號（選填，用於成績單圖片）</label>
            <input type="text" id="quiz-name-input" class="quiz-text-input" maxlength="20" placeholder="例：801 王小明" value="${cfg.studentName.replace(/"/g, '&quot;')}" />
          </div>
        </div>

        <div class="step-actions" style="margin-top:20px;">
          <button type="button" class="btn btn-accent" id="quiz-start-btn" style="font-size:1.08rem; padding:12px 28px;">
            🚀 開始測驗（共 ${actualCount} 題）
          </button>
        </div>
      </div>

      ${
        history.length > 0
          ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📜 最近 5 次小考紀錄</h3>
          </div>
          <div class="stat-table-wrap">
            <table class="stat-table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th>範圍</th>
                  <th>答對</th>
                  <th>分數</th>
                  <th>耗時</th>
                </tr>
              </thead>
              <tbody>
                ${history
                  .map(
                    (h) => `
                  <tr>
                    <td>${h.date}</td>
                    <td>${h.scopeLabel}</td>
                    <td>${h.correctCount} / ${h.total}</td>
                    <td style="font-weight:900; color:${h.score >= 80 ? 'var(--success)' : h.score >= 60 ? 'var(--blue)' : 'var(--rose)'};">${h.score} 分</td>
                    <td>${h.timed ? formatTime(h.elapsedSec) : '不限時'}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
          : ''
      }
    `;

    rootEl.querySelector('#quiz-back-home').addEventListener('click', () => window.MathApp.navigate('home'));

    rootEl.querySelectorAll('[data-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cfg.scope = btn.dataset.scope;
        renderSetup();
      });
    });

    rootEl.querySelectorAll('[data-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cfg.count = Number(btn.dataset.count);
        renderSetup();
      });
    });

    rootEl.querySelectorAll('[data-timed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cfg.timed = btn.dataset.timed === '1';
        renderSetup();
      });
    });

    const nameInp = rootEl.querySelector('#quiz-name-input');
    nameInp.addEventListener('input', () => {
      cfg.studentName = nameInp.value;
    });

    rootEl.querySelector('#quiz-start-btn').addEventListener('click', () => {
      startNewSession();
    });
  }

  function renderTaking() {
    const q = session.questions[session.currentIdx];
    const total = session.questions.length;
    const answeredCount = session.answers.filter(isAnswered).length;
    const unansweredIdxs = session.answers
      .map((a, i) => (isAnswered(a) ? null : i + 1))
      .filter((n) => n !== null);
    const curAns = session.answers[session.currentIdx];

    const navDotsHtml = session.questions
      .map((_, i) => {
        const cls = [
          'quiz-dot',
          i === session.currentIdx ? 'current' : '',
          isAnswered(session.answers[i]) ? 'answered' : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `<button type="button" class="${cls}" data-jump="${i}">${i + 1}</button>`;
      })
      .join('');

    const inputAreaHtml =
      q.type === 'choice'
        ? `
        <div class="quiz-choices">
          ${q.shuffledOptions
            .map(
              (opt, idx) => `
            <button type="button" class="quiz-choice-btn ${curAns === String(idx) ? 'selected' : ''}" data-pick-opt="${idx}">
              <span class="quiz-opt-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${opt.text}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `
        : `
        <div class="quiz-input-wrap kb-scope">
          <span style="font-weight:800;">請輸入答案：</span>
          <input class="math-input" id="quiz-fill-input" value="${String(curAns).replace(/"/g, '&quot;')}" placeholder="${q.placeholder || '輸入答案'}" />
          <span style="font-size:0.86rem; color:var(--ink-muted);">（點擊輸入框可開啟數學小鍵盤）</span>
        </div>
      `;

    rootEl.innerHTML = `
      <div class="quiz-topbar-card">
        <div class="quiz-meta-left">
          <button type="button" class="btn btn-outline btn-sm" id="quiz-abort-btn">← 結束回設定</button>
          <span class="unit-code">${getScopeLabel(session.scope)}</span>
        </div>
        <div class="quiz-meta-right">
          <span class="quiz-stat-badge">已答 ${answeredCount} / ${total}</span>
          ${session.timed ? `<span class="quiz-stat-badge timer">⏱️ <span id="quiz-timer-val">${formatTime(session.elapsedSec)}</span></span>` : ''}
        </div>
      </div>

      <div class="quiz-progress-track">
        <div class="quiz-progress-fill" style="width:${Math.round((answeredCount / total) * 100)}%;"></div>
      </div>

      <div class="quiz-nav-dots" aria-label="題號導覽">${navDotsHtml}</div>

      <div class="card">
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="card-badge badge-example">第 ${session.currentIdx + 1} / ${total} 題</span>
            <span class="card-badge badge-demo">單元 ${q.unit}</span>
          </div>
          <span class="status-badge ${isAnswered(curAns) ? 'ready' : 'planned'}">${isAnswered(curAns) ? '已作答' : '尚未作答'}</span>
        </div>

        <div class="problem-box" style="margin-bottom:14px;">
          <div class="problem-eq" style="font-size:1.22rem; line-height:1.6;">${q.promptHtml}</div>
          ${q.extraHtml ? q.extraHtml() : ''}
        </div>

        ${inputAreaHtml}

        ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml(`quiz_${q.id}`) : ''}

        ${
          confirmSubmitOpen
            ? `
          <div class="step-feedback hint show" style="margin-top:16px;">
            <div>⚠️ 還有 <strong>${unansweredIdxs.length} 題</strong>尚未作答（第 ${unansweredIdxs.join('、')} 題），確定要現在交卷嗎？</div>
            <div class="step-actions" style="margin-top:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="quiz-confirm-back">回去補答</button>
              <button type="button" class="btn btn-accent btn-sm" id="quiz-confirm-force">仍要交卷</button>
            </div>
          </div>
        `
            : ''
        }

        <div class="quiz-footer-nav">
          <button type="button" class="btn btn-outline" id="quiz-prev" ${session.currentIdx === 0 ? 'disabled' : ''}>← 上一題</button>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${
              session.currentIdx < total - 1
                ? `<button type="button" class="btn btn-primary" id="quiz-next">下一題 →</button>`
                : ''
            }
            <button type="button" class="btn btn-accent" id="quiz-submit-btn">📬 交卷看成績</button>
          </div>
        </div>
      </div>
    `;

    if (window.MathApp.scratchpad) window.MathApp.scratchpad.hydrate(rootEl);

    rootEl.querySelector('#quiz-abort-btn').addEventListener('click', () => {
      cleanup();
      phase = 'setup';
      render();
    });

    rootEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.currentIdx = Number(btn.dataset.jump);
        confirmSubmitOpen = false;
        window.MathApp.keyboard.close();
        render();
      });
    });

    rootEl.querySelectorAll('[data-pick-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        session.answers[session.currentIdx] = btn.dataset.pickOpt;
        confirmSubmitOpen = false;
        render();
      });
    });

    const fillInp = rootEl.querySelector('#quiz-fill-input');
    if (fillInp) {
      fillInp.addEventListener('input', () => {
        session.answers[session.currentIdx] = fillInp.value;
        confirmSubmitOpen = false;
        // 同步進度文字而不重建 DOM 以免打斷輸入法
        const newCount = session.answers.filter(isAnswered).length;
        const statEl = rootEl.querySelector('.quiz-stat-badge');
        if (statEl) statEl.textContent = `已答 ${newCount} / ${total}`;
        const fillBar = rootEl.querySelector('.quiz-progress-fill');
        if (fillBar) fillBar.style.width = `${Math.round((newCount / total) * 100)}%`;
        const dotEl = rootEl.querySelector(`[data-jump="${session.currentIdx}"]`);
        if (dotEl) dotEl.classList.toggle('answered', isAnswered(fillInp.value));
      });
    }

    const prevBtn = rootEl.querySelector('#quiz-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (session.currentIdx > 0) {
          session.currentIdx--;
          confirmSubmitOpen = false;
          window.MathApp.keyboard.close();
          render();
        }
      });
    }

    const nextBtn = rootEl.querySelector('#quiz-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (session.currentIdx < total - 1) {
          session.currentIdx++;
          confirmSubmitOpen = false;
          window.MathApp.keyboard.close();
          render();
        }
      });
    }

    rootEl.querySelector('#quiz-submit-btn').addEventListener('click', () => {
      if (unansweredIdxs.length > 0) {
        confirmSubmitOpen = true;
        render();
      } else {
        evaluateSession();
      }
    });

    const backBtn = rootEl.querySelector('#quiz-confirm-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        confirmSubmitOpen = false;
        session.currentIdx = unansweredIdxs[0] - 1;
        render();
      });
    }

    const forceBtn = rootEl.querySelector('#quiz-confirm-force');
    if (forceBtn) {
      forceBtn.addEventListener('click', () => {
        evaluateSession();
      });
    }
  }

  function renderResult() {
    const res = lastResult;
    const tier = getTier(res.score);

    const reviewHtml = res.details
      .map(
        (d, idx) => `
      <div class="quiz-review-item ${d.isCorrect ? 'ok' : 'err'}">
        <div class="quiz-review-head">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="status-badge ${d.isCorrect ? 'ready' : 'planned'}" style="${!d.isCorrect ? 'background:#fee2e2; color:#b91c1c;' : ''}">
              ${d.isCorrect ? '✅ 答對' : '❌ 答錯'}
            </span>
            <strong>第 ${idx + 1} 題</strong>
            <span class="unit-code">${d.q.unit}</span>
          </div>
        </div>
        <div class="quiz-review-prompt">${d.q.promptHtml}</div>
        <div class="quiz-review-ans">
          <span>你的答案：<strong style="color:${d.isCorrect ? 'var(--success)' : 'var(--rose)'};">${d.userDisplay}</strong></span>
          <span>正確答案：<strong style="color:var(--primary-dark);">${d.q.answerDisplay}</strong></span>
        </div>
        <div class="quiz-review-exp">💡 <strong>詳細解析：</strong>${d.q.explanation}</div>
      </div>
    `
      )
      .join('');

    rootEl.innerHTML = `
      <div class="quiz-score-banner">
        <div class="quiz-score-emoji">${tier.emoji}</div>
        <div class="quiz-score-num" style="color:${tier.color};">${res.score} <span>分</span></div>
        <h2 class="quiz-score-title">${tier.label}</h2>
        <div class="quiz-score-meta">
          <span>範圍：${res.scopeLabel}</span>
          <span>答對：${res.correctCount} / ${res.total} 題</span>
          <span>耗時：${res.timed ? formatTime(res.elapsedSec) : '不限時'}</span>
          ${res.studentName ? `<span>姓名：${res.studentName}</span>` : ''}
        </div>
        <div class="quiz-result-actions">
          ${
            res.wrongQuestions.length > 0
              ? `<button type="button" class="btn btn-accent" id="quiz-retry-wrong">🔁 只重練錯題（${res.wrongQuestions.length} 題）</button>`
              : ''
          }
          <button type="button" class="btn btn-primary" id="quiz-download-card">📷 下載成績單圖片</button>
          <button type="button" class="btn btn-soft" id="quiz-retake">再考一次</button>
          <button type="button" class="btn btn-outline" id="quiz-back-setup">回設定頁</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📋 逐題批改與詳解檢討</h3>
        </div>
        <div class="quiz-review-list">${reviewHtml}</div>
      </div>
    `;

    const retryBtn = rootEl.querySelector('#quiz-retry-wrong');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        startNewSession(res.wrongQuestions, 'retry');
      });
    }

    rootEl.querySelector('#quiz-download-card').addEventListener('click', downloadScoreCard);
    rootEl.querySelector('#quiz-retake').addEventListener('click', () => startNewSession());
    rootEl.querySelector('#quiz-back-setup').addEventListener('click', () => {
      phase = 'setup';
      render();
    });
  }

  function mount(root) {
    rootEl = root;
    phase = 'setup';
    confirmSubmitOpen = false;
    cleanup();
    render();
  }

  window.MathApp.units.quiz = { mount, cleanup };
})();
