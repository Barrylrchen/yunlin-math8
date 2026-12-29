/* ==========================================================================
   mathFormat.js — 數學式排版工具與學生答案正規化比對引擎
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  /** 建立分數 HTML */
  function frac(num, den) {
    return `<span class="math-frac"><span class="math-frac-num">${num}</span><span class="math-frac-den">${den}</span></span>`;
  }

  /** 建立根號 HTML */
  function sqrt(inner) {
    return `<span class="math-sqrt"><span class="math-sqrt-sign">√</span><span class="math-sqrt-body">${inner}</span></span>`;
  }

  /** 建立次方 HTML */
  function sup(base, exp) {
    return `${base}<sup class="math-sup">${exp}</sup>`;
  }

  /** 建立變數 x */
  function v(name) {
    return `<span class="math-var">${name || 'x'}</span>`;
  }

  /** 將輸入字串正規化（支援全形符號、空白、+- 轉 ±、sqrt 轉 √） */
  function normalizeInput(raw) {
    if (raw === null || raw === undefined) return '';
    return String(raw)
      .trim()
      .replace(/\s+/g, '')
      .replace(/－|—|–/g, '-')
      .replace(/＋/g, '+')
      .replace(/／/g, '/')
      .replace(/（/g, '(')
      .replace(/）/g, ')')
      .replace(/±|\+\-|-\+/g, '±')
      .replace(/sqrt\(([^)]+)\)/gi, '√$1')
      .replace(/√\(([^)]+)\)/g, '√$1')
      .replace(/^\+/, '');
  }

  /** 嘗試將簡單數字或分數（如 -9/2）轉成數值 */
  function tryParseNumber(str) {
    const s = normalizeInput(str);
    if (!s) return null;
    if (/^-?\d+(\.\d+)?$/.test(s)) {
      return parseFloat(s);
    }
    const fracMatch = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (fracMatch) {
      const den = parseFloat(fracMatch[2]);
      if (den === 0) return null;
      return parseFloat(fracMatch[1]) / den;
    }
    return null;
  }

  /**
   * 檢查學生輸入是否符合任一正確答案
   * @param {string} userRaw 學生輸入
   * @param {string|string[]} accepted 正確答案陣列（或單一字串）
   * @param {boolean} allowNumericEquiv 是否允許等值小數/分數（例如 4.5 === 9/2）
   */
  function isAnswerMatch(userRaw, accepted, allowNumericEquiv) {
    const normUser = normalizeInput(userRaw);
    if (!normUser) return false;
    const list = Array.isArray(accepted) ? accepted : [accepted];

    for (let i = 0; i < list.length; i++) {
      const normAcc = normalizeInput(list[i]);
      if (normUser === normAcc) return true;
      if (allowNumericEquiv !== false) {
        const uNum = tryParseNumber(normUser);
        const aNum = tryParseNumber(normAcc);
        if (uNum !== null && aNum !== null && Math.abs(uNum - aNum) < 1e-6) {
          return true;
        }
      }
    }
    return false;
  }

  window.MathApp.math = {
    frac,
    sqrt,
    sup,
    v,
    normalizeInput,
    tryParseNumber,
    isAnswerMatch
  };
})();
