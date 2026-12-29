/* ==========================================================================
   scratchpad.js — 學生專用「題目下方 iPad 手寫計算紙（方格紙白板）」
   特性：
   - 每題獨立記憶手寫筆跡（切換步驟、檢查答案、重整網頁皆不遺失）
   - 專為 iPad / Apple Pencil / 手指書寫優化（防誤捲動、淡灰方格對齊線）
   - 支援黑/藍/紅筆、橡皮擦、復原、清空、加高紙張、存成 PNG 圖片
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  const STORAGE_PREFIX = 'yunlin_math8_pad_v1_';

  // 記憶體快取：{ [padId]: { open: bool, height: number, tool: string, color: string, strokes: [] } }
  const padStates = {};

  function getPadState(padId) {
    if (!padStates[padId]) {
      let savedStrokes = [];
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + padId);
        if (raw) savedStrokes = JSON.parse(raw) || [];
      } catch (_) {}

      padStates[padId] = {
        open: savedStrokes.length > 0, // 若學生已寫過筆記，預設保持展開
        height: 240,
        tool: 'pen',
        color: '#1f2937', // 預設深黑鉛筆/原子筆色
        strokes: savedStrokes
      };
    }
    return padStates[padId];
  }

  function persistStrokes(padId, strokes) {
    try {
      // 壓縮座標為整數以節省 localStorage 空間
      const compact = strokes.map((s) => ({
        t: s.t,
        c: s.c,
        w: s.w,
        p: s.p.map((pt) => [Math.round(pt[0]), Math.round(pt[1])])
      }));
      localStorage.setItem(STORAGE_PREFIX + padId, JSON.stringify(compact));
    } catch (_) {
      // 空間不足或隱私模式時靜默略過
    }
  }

  /** 產生放置於題目卡片底部的容器佔位 HTML */
  function getShellHtml(padId) {
    return `<div class="scratchpad-host" data-pad-id="${padId}"></div>`;
  }

  /** 在指定容器內啟用所有 .scratchpad-host */
  function hydrate(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('.scratchpad-host').forEach((host) => {
      const padId = host.dataset.padId;
      if (padId) mountPad(host, padId);
    });
  }

  function mountPad(host, padId) {
    const st = getPadState(padId);

    function render() {
      const hasInk = st.strokes.length > 0;
      const colors = [
        { hex: '#1f2937', title: '黑筆' },
        { hex: '#2563eb', title: '藍筆' },
        { hex: '#dc2626', title: '紅筆' }
      ];

      host.innerHTML = `
        <div class="scratchpad-box ${st.open ? 'open' : ''}">
          <div class="scratchpad-bar">
            <button type="button" class="scratchpad-toggle" data-sp="toggle">
              <span>📝</span>
              <span>${st.open ? '收合手寫計算紙' : '展開手寫計算紙（iPad 計算區）'}</span>
              ${hasInk && !st.open ? `<span class="sp-ink-badge">已留有算式</span>` : ''}
            </button>

            ${
              st.open
                ? `
              <div class="sp-tools">
                <div class="sp-group">
                  ${colors
                    .map(
                      (c) => `
                    <button type="button" class="sp-color ${st.tool === 'pen' && st.color === c.hex ? 'active' : ''}"
                      data-sp="color" data-val="${c.hex}" title="${c.title}" style="background:${c.hex};"></button>
                  `
                    )
                    .join('')}
                  <button type="button" class="sp-btn ${st.tool === 'eraser' ? 'active' : ''}" data-sp="eraser" title="橡皮擦">🧽 擦掉</button>
                </div>

                <div class="sp-group">
                  <button type="button" class="sp-btn" data-sp="undo" ${!hasInk ? 'disabled' : ''} title="復原上一筆">↩️ 復原</button>
                  <button type="button" class="sp-btn" data-sp="clear" ${!hasInk ? 'disabled' : ''} title="清空計算紙">🗑️ 清空</button>
                  <button type="button" class="sp-btn" data-sp="tall" title="切換計算紙高度">${st.height > 260 ? '↕️ 縮回' : '↕️ 加高'}</button>
                  <button type="button" class="sp-btn" data-sp="save" ${!hasInk ? 'disabled' : ''} title="將手寫過程存成 PNG 圖片">📷 存圖</button>
                </div>
              </div>
            `
                : ''
            }
          </div>

          ${
            st.open
              ? `
            <div class="scratchpad-stage" style="height:${st.height}px;">
              <canvas class="scratchpad-canvas ${st.tool === 'eraser' ? 'erasing' : ''}"></canvas>
              ${!hasInk ? `<div class="scratchpad-placeholder">✍️ 可直接用手指、Apple Pencil 或滑鼠在這裡寫計算過程…</div>` : ''}
            </div>
          `
              : ''
          }
        </div>
      `;

      // 綁定展開/收合
      host.querySelector('[data-sp="toggle"]').addEventListener('click', () => {
        st.open = !st.open;
        render();
      });

      if (!st.open) return;

      const canvas = host.querySelector('.scratchpad-canvas');
      const stage = host.querySelector('.scratchpad-stage');
      const ctx = canvas.getContext('2d');

      function resizeAndDraw() {
        const rect = stage.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const w = Math.max(100, Math.floor(rect.width));
        const h = Math.max(100, Math.floor(rect.height));
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawAll(ctx, w, h, st.strokes);
      }

      // 工具按鈕
      host.querySelectorAll('[data-sp="color"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          st.tool = 'pen';
          st.color = btn.dataset.val;
          render();
        });
      });

      host.querySelector('[data-sp="eraser"]').addEventListener('click', () => {
        st.tool = st.tool === 'eraser' ? 'pen' : 'eraser';
        render();
      });

      host.querySelector('[data-sp="undo"]').addEventListener('click', () => {
        if (st.strokes.length === 0) return;
        st.strokes.pop();
        persistStrokes(padId, st.strokes);
        render();
      });

      host.querySelector('[data-sp="clear"]').addEventListener('click', () => {
        if (st.strokes.length === 0) return;
        st.strokes = [];
        persistStrokes(padId, st.strokes);
        render();
      });

      host.querySelector('[data-sp="tall"]').addEventListener('click', () => {
        st.height = st.height > 260 ? 240 : 400;
        render();
      });

      host.querySelector('[data-sp="save"]').addEventListener('click', () => {
        exportPng(canvas, st.strokes, padId);
      });

      // 手寫繪圖事件（支援 iPad Safari / Apple Pencil / 滑鼠）
      let drawing = false;
      let activeStroke = null;

      function getLocalPt(e) {
        const rect = canvas.getBoundingClientRect();
        return [e.clientX - rect.left, e.clientY - rect.top];
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        drawing = true;
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }

        // 隱藏提示字
        const ph = stage.querySelector('.scratchpad-placeholder');
        if (ph) ph.style.display = 'none';

        const pt = getLocalPt(e);
        activeStroke = {
          t: st.tool,
          c: st.color,
          w: st.tool === 'eraser' ? 22 : 3.2,
          p: [pt]
        };
        st.strokes.push(activeStroke);
        drawAll(ctx, stage.clientWidth, stage.clientHeight, st.strokes);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!drawing || !activeStroke) return;
        e.preventDefault();
        const pt = getLocalPt(e);
        const prev = activeStroke.p[activeStroke.p.length - 1];
        if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= 1.5) {
          activeStroke.p.push(pt);
          drawAll(ctx, stage.clientWidth, stage.clientHeight, st.strokes);
        }
      });

      function finishStroke() {
        if (!drawing) return;
        drawing = false;
        activeStroke = null;
        persistStrokes(padId, st.strokes);
        // 更新按鈕 disabled 狀態而不閃爍重建畫布
        host.querySelectorAll('[data-sp="undo"], [data-sp="clear"], [data-sp="save"]').forEach((b) => {
          b.disabled = st.strokes.length === 0;
        });
      }

      canvas.addEventListener('pointerup', finishStroke);
      canvas.addEventListener('pointercancel', finishStroke);

      // 防止 iPad Safari 單指書寫時觸發頁面捲動
      canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

      // 初次繪製（使用 rAF 確保排版寬度已計算完成）
      requestAnimationFrame(resizeAndDraw);
    }

    render();
  }

  function drawAll(ctx, w, h, strokes) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      if (!s.p || s.p.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = s.w || 3.2;

      if (s.t === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = s.c || '#1f2937';
      }

      ctx.beginPath();
      ctx.moveTo(s.p[0][0], s.p[0][1]);
      if (s.p.length === 1) {
        ctx.lineTo(s.p[0][0] + 0.1, s.p[0][1] + 0.1);
      } else {
        for (let j = 1; j < s.p.length; j++) {
          ctx.lineTo(s.p[j][0], s.p[j][1]);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  /** 將計算紙（含方格紙底色與筆跡）匯出為 PNG */
  function exportPng(srcCanvas, strokes, padId) {
    const w = srcCanvas.clientWidth || 600;
    const h = srcCanvas.clientHeight || 240;
    const out = document.createElement('canvas');
    out.width = w * 2;
    out.height = h * 2;
    const octx = out.getContext('2d');
    octx.scale(2, 2);

    // 繪製作業簿方格底
    octx.fillStyle = '#fffdf7';
    octx.fillRect(0, 0, w, h);
    octx.strokeStyle = '#ebe5d5';
    octx.lineWidth = 1;
    for (let x = 24; x < w; x += 24) {
      octx.beginPath();
      octx.moveTo(x, 0);
      octx.lineTo(x, h);
      octx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      octx.beginPath();
      octx.moveTo(0, y);
      octx.lineTo(w, y);
      octx.stroke();
    }

    // 疊上筆跡（使用獨立離屏畫布避免橡皮擦挖空方格底色）
    const ink = document.createElement('canvas');
    ink.width = w * 2;
    ink.height = h * 2;
    const ictx = ink.getContext('2d');
    ictx.scale(2, 2);
    drawAll(ictx, w, h, strokes);
    octx.drawImage(ink, 0, 0, w, h);

    const link = document.createElement('a');
    link.download = `手寫計算過程_${padId}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    if (window.MathApp.showToast) window.MathApp.showToast('📷 已下載手寫計算過程圖片！', 'success');
  }

  window.MathApp.scratchpad = {
    getShellHtml,
    hydrate
  };
})();
