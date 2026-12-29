/* ==========================================================================
   annotator.js — 老師課堂畫面批註工具（透明畫布白板）
   支援：多色畫筆、半透明螢光筆、橡皮擦、粗細切換、復原(Undo)、全部清除、
         「穿透操作網頁（保留筆跡）」模式，以及滑鼠／觸控筆／電子白板操作。
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  let isOpen = false;       // 是否顯示批註工具列
  let isDrawingMode = true; // true = 畫布攔截點擊進行繪圖；false = 穿透操作下方網頁（保留筆跡）
  let tool = 'pen';         // 'pen' | 'highlighter' | 'eraser'
  let color = '#dc2626';    // 預設紅筆
  let widthIdx = 1;         // 0: 細, 1: 中, 2: 粗
  const WIDTHS = [
    { label: '細', pen: 3, hl: 16, eraser: 20 },
    { label: '中', pen: 5, hl: 24, eraser: 32 },
    { label: '粗', pen: 9, hl: 34, eraser: 48 }
  ];

  // 以「頁面絕對座標 (pageX, pageY)」儲存筆跡，捲動或展開步驟都不會跑位，且可完美復原！
  let strokes = [];
  let currentStroke = null;
  let pointerDown = false;

  let canvas = null;
  let ctx = null;
  let toolbarEl = null;
  let toggleBtn = null;

  function init() {
    toggleBtn = document.getElementById('btn-annotate');
    if (!toggleBtn) return;

    // 建立覆蓋全頁的透明畫布
    canvas = document.createElement('canvas');
    canvas.id = 'annotate-canvas';
    canvas.className = 'annotate-canvas';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');

    // 建立浮動批註工具列
    toolbarEl = document.createElement('div');
    toolbarEl.id = 'annotate-toolbar';
    toolbarEl.className = 'annotate-toolbar';
    toolbarEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(toolbarEl);

    renderToolbar();

    // 頂部導覽列按鈕
    toggleBtn.addEventListener('click', () => {
      if (!isOpen) {
        open(true);
      } else {
        close();
      }
    });

    // 繪圖指標事件（支援滑鼠、觸控、手寫筆）
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // 捲動或視窗縮放時重新繪製視窗內的筆跡
    window.addEventListener('scroll', redraw, { passive: true });
    window.addEventListener('resize', resizeCanvas);

    // 鍵盤快捷鍵：Ctrl+Z 復原、Esc 切換穿透操作
    window.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'Escape') {
        setDrawingMode(!isDrawingMode);
      }
    });

    resizeCanvas();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function open(startDrawing) {
    isOpen = true;
    isDrawingMode = startDrawing !== false;
    toggleBtn.classList.add('active');
    toolbarEl.classList.add('open');
    toolbarEl.setAttribute('aria-hidden', 'false');
    updateCanvasPointer();
    renderToolbar();
    resizeCanvas();
    if (window.MathApp.keyboard) window.MathApp.keyboard.close();
  }

  function close() {
    isOpen = false;
    isDrawingMode = false;
    toggleBtn.classList.remove('active');
    toolbarEl.classList.remove('open');
    toolbarEl.setAttribute('aria-hidden', 'true');
    updateCanvasPointer();
  }

  function setDrawingMode(flag) {
    isDrawingMode = flag;
    updateCanvasPointer();
    renderToolbar();
  }

  function updateCanvasPointer() {
    if (!canvas) return;
    if (isOpen && isDrawingMode) {
      canvas.classList.add('drawing');
      canvas.classList.toggle('erasing', tool === 'eraser');
    } else {
      canvas.classList.remove('drawing', 'erasing');
    }
  }

  function onPointerDown(e) {
    if (!isOpen || !isDrawingMode) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    pointerDown = true;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }

    const wSpec = WIDTHS[widthIdx];
    const strokeWidth = tool === 'highlighter' ? wSpec.hl : tool === 'eraser' ? wSpec.eraser : wSpec.pen;

    currentStroke = {
      tool,
      color,
      width: strokeWidth,
      points: [{ x: e.clientX + window.scrollX, y: e.clientY + window.scrollY }]
    };
    strokes.push(currentStroke);
    redraw();
  }

  function onPointerMove(e) {
    if (!pointerDown || !currentStroke) return;
    e.preventDefault();
    const pt = { x: e.clientX + window.scrollX, y: e.clientY + window.scrollY };
    const prev = currentStroke.points[currentStroke.points.length - 1];
    // 過濾極小抖動，減少點數
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
      currentStroke.points.push(pt);
      redraw();
    }
  }

  function onPointerUp() {
    if (!pointerDown) return;
    pointerDown = false;
    currentStroke = null;
    renderToolbar();
  }

  function redraw() {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (strokes.length === 0) return;

    const sx = window.scrollX;
    const sy = window.scrollY;

    for (let i = 0; i < strokes.length; i++) {
      const st = strokes[i];
      if (!st.points || st.points.length === 0) continue;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = st.width;

      if (st.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (st.tool === 'highlighter') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.34;
        ctx.strokeStyle = '#facc15';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = st.color;
      }

      ctx.beginPath();
      const p0 = st.points[0];
      ctx.moveTo(p0.x - sx, p0.y - sy);
      if (st.points.length === 1) {
        ctx.lineTo(p0.x - sx + 0.1, p0.y - sy + 0.1);
      } else {
        for (let j = 1; j < st.points.length; j++) {
          const p = st.points[j];
          ctx.lineTo(p.x - sx, p.y - sy);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function undo() {
    if (strokes.length === 0) return;
    strokes.pop();
    redraw();
    renderToolbar();
  }

  function clearAll() {
    if (strokes.length === 0) return;
    strokes = [];
    redraw();
    renderToolbar();
    if (window.MathApp.showToast) window.MathApp.showToast('已清除所有畫面批註');
  }

  function renderToolbar() {
    if (!toolbarEl) return;

    const colors = [
      { hex: '#dc2626', name: '紅筆' },
      { hex: '#2563eb', name: '藍筆' },
      { hex: '#16a34a', name: '綠筆' },
      { hex: '#1f2937', name: '黑筆' }
    ];

    toolbarEl.innerHTML = `
      <div class="ann-group">
        <button type="button" class="ann-btn ${isDrawingMode ? 'mode-on' : 'mode-pass'}" data-ann="toggle-draw" title="切換「批註繪圖」或「操作網頁（保留筆跡）」">
          ${isDrawingMode ? '🖊️ 批註中' : '🖱️ 操作網頁'}
        </button>
      </div>

      <span class="ann-sep"></span>

      <div class="ann-group">
        <button type="button" class="ann-btn ${tool === 'pen' && isDrawingMode ? 'active' : ''}" data-ann="tool" data-val="pen" title="畫筆">✏️ 畫筆</button>
        <button type="button" class="ann-btn ${tool === 'highlighter' && isDrawingMode ? 'active' : ''}" data-ann="tool" data-val="highlighter" title="黃色螢光筆">🖍️ 螢光</button>
        <button type="button" class="ann-btn ${tool === 'eraser' && isDrawingMode ? 'active' : ''}" data-ann="tool" data-val="eraser" title="橡皮擦">🧽 擦掉</button>
      </div>

      <span class="ann-sep"></span>

      <div class="ann-group ann-colors" aria-label="筆色選擇">
        ${colors
          .map(
            (c) => `
          <button type="button" class="ann-color-dot ${tool === 'pen' && color === c.hex ? 'active' : ''}"
            data-ann="color" data-val="${c.hex}" title="${c.name}" style="background:${c.hex};"></button>
        `
          )
          .join('')}
      </div>

      <div class="ann-group" aria-label="線條粗細">
        ${WIDTHS.map(
          (w, idx) => `
          <button type="button" class="ann-size-btn ${widthIdx === idx ? 'active' : ''}" data-ann="width" data-val="${idx}">${w.label}</button>
        `
        ).join('')}
      </div>

      <span class="ann-sep"></span>

      <div class="ann-group">
        <button type="button" class="ann-btn" data-ann="undo" ${strokes.length === 0 ? 'disabled' : ''} title="復原上一筆 (Ctrl+Z)">↩️ 復原</button>
        <button type="button" class="ann-btn danger" data-ann="clear" ${strokes.length === 0 ? 'disabled' : ''} title="清除所有筆跡">🗑️ 清除</button>
        <button type="button" class="ann-btn close" data-ann="close" title="收合工具列（筆跡保留）">✕</button>
      </div>
    `;

    toolbarEl.querySelector('[data-ann="toggle-draw"]').addEventListener('click', () => {
      setDrawingMode(!isDrawingMode);
    });

    toolbarEl.querySelectorAll('[data-ann="tool"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tool = btn.dataset.val;
        isDrawingMode = true;
        updateCanvasPointer();
        renderToolbar();
      });
    });

    toolbarEl.querySelectorAll('[data-ann="color"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        color = btn.dataset.val;
        tool = 'pen';
        isDrawingMode = true;
        updateCanvasPointer();
        renderToolbar();
      });
    });

    toolbarEl.querySelectorAll('[data-ann="width"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        widthIdx = Number(btn.dataset.val);
        renderToolbar();
      });
    });

    toolbarEl.querySelector('[data-ann="undo"]').addEventListener('click', undo);
    toolbarEl.querySelector('[data-ann="clear"]').addEventListener('click', clearAll);
    toolbarEl.querySelector('[data-ann="close"]').addEventListener('click', close);
  }

  window.MathApp.annotator = {
    init,
    open,
    close,
    clearAll,
    undo
  };
})();
