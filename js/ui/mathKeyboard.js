/* ==========================================================================
   mathKeyboard.js — 平板與電腦通用的觸控數學小鍵盤
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  const KEYS = [
    { label: '7', val: '7' },
    { label: '8', val: '8' },
    { label: '9', val: '9' },
    { label: '-', val: '-', cls: 'op' },
    { label: '±', val: '±', cls: 'op' },
    { label: '√', val: '√', cls: 'op' },
    { label: '⌫', action: 'backspace', cls: 'del' },

    { label: '4', val: '4' },
    { label: '5', val: '5' },
    { label: '6', val: '6' },
    { label: '+', val: '+', cls: 'op' },
    { label: '/', val: '/', cls: 'op' },
    { label: '.', val: '.', cls: 'op' },
    { label: '清除', action: 'clear', cls: 'del' },

    { label: '1', val: '1' },
    { label: '2', val: '2' },
    { label: '3', val: '3' },
    { label: '0', val: '0' },
    { label: '(', val: '(', cls: 'op' },
    { label: ')', val: ')', cls: 'op' },
    { label: '下一格', action: 'next', cls: 'op' }
  ];

  let activeInput = null;
  let drawerEl = null;
  let previewEl = null;

  function init() {
    drawerEl = document.getElementById('math-kb-drawer');
    previewEl = document.getElementById('kb-preview-value');
    const gridEl = document.getElementById('math-kb-grid');
    if (!drawerEl || !gridEl) return;

    gridEl.innerHTML = KEYS.map((k, idx) => {
      return `<button type="button" class="kb-key ${k.cls || ''}" data-kb-idx="${idx}">${k.label}</button>`;
    }).join('');

    gridEl.addEventListener('pointerdown', function (e) {
      // 防止點擊鍵盤按鈕時讓 input 失焦
      e.preventDefault();
    });

    gridEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.kb-key');
      if (!btn || !activeInput) return;
      const key = KEYS[Number(btn.dataset.kbIdx)];
      if (!key) return;

      if (key.action === 'backspace') {
        activeInput.value = activeInput.value.slice(0, -1);
      } else if (key.action === 'clear') {
        activeInput.value = '';
      } else if (key.action === 'next') {
        focusNextInput();
        return;
      } else if (key.val) {
        activeInput.value += key.val;
      }

      activeInput.dispatchEvent(new Event('input', { bubbles: true }));
      syncPreview();
    });

    document.getElementById('kb-btn-close').addEventListener('click', close);
    document.getElementById('kb-btn-done').addEventListener('click', function () {
      if (activeInput) {
        const formRow = activeInput.closest('.step-row, .kb-scope');
        const checkBtn = formRow ? formRow.querySelector('[data-action="check-step"], [data-kb-submit]') : null;
        close();
        if (checkBtn && !checkBtn.disabled) {
          checkBtn.click();
        }
      } else {
        close();
      }
    });

    // 全域事件委派：點到任何 .math-input 就開啟小鍵盤
    document.addEventListener('focusin', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('math-input') && !e.target.disabled) {
        openFor(e.target);
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target === activeInput) {
        syncPreview();
      }
    });

    // 按 Enter 直接檢核當前步驟
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('math-input')) {
        const formRow = e.target.closest('.step-row, .kb-scope');
        const checkBtn = formRow ? formRow.querySelector('[data-action="check-step"], [data-kb-submit]') : null;
        if (checkBtn && !checkBtn.disabled) {
          e.preventDefault();
          checkBtn.click();
        }
      }
    });
  }

  function openFor(inputEl) {
    if (activeInput && activeInput !== inputEl) {
      activeInput.classList.remove('kb-focused');
    }
    activeInput = inputEl;
    activeInput.classList.add('kb-focused');
    drawerEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    syncPreview();
  }

  function syncPreview() {
    if (!previewEl) return;
    previewEl.textContent = activeInput && activeInput.value ? activeInput.value : '（空白）';
  }

  function focusNextInput() {
    if (!activeInput) return;
    const scope = activeInput.closest('.step-row, .kb-scope') || document;
    const inputs = Array.from(scope.querySelectorAll('.math-input:not(:disabled)'));
    const idx = inputs.indexOf(activeInput);
    if (idx >= 0 && idx + 1 < inputs.length) {
      inputs[idx + 1].focus();
    } else {
      close();
    }
  }

  function close() {
    if (activeInput) {
      activeInput.classList.remove('kb-focused');
      activeInput = null;
    }
    if (drawerEl) {
      drawerEl.classList.remove('open');
      drawerEl.setAttribute('aria-hidden', 'true');
    }
  }

  window.MathApp.keyboard = { init, openFor, close };
})();
