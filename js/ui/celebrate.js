/* ==========================================================================
   celebrate.js — 強化版答對獎勵系統（全螢幕彩帶煙火 + 獎章彈窗 + Web Audio 音效）
   無需外部音檔或套件，離線即可發出清脆音效與華麗粒子動畫！
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  let soundEnabled = true;
  let audioCtx = null;
  let confettiCanvas = null;
  let confettiCtx = null;
  let particles = [];
  let animFrame = null;
  let modalTimer = null;

  const PRAISES = [
    { badge: '🏆', title: '太神啦！完全過關！', sub: '你的每一步運算都超精準！' },
    { badge: '🌟', title: '雲林數感王！', sub: '親手算出來就是這麼有成就感！' },
    { badge: '🚀', title: '解題速度與準度滿分！', sub: '這個觀念你已經完全掌握囉！' },
    { badge: '🎯', title: '正中紅心！一次到位！', sub: '繼續保持這股氣勢挑戰下一題！' },
    { badge: '🔥', title: '勢不可擋！又拿一顆星！', sub: '數學實力正在穩定升級中！' }
  ];

  function init() {
    // 音效開關按鈕
    const soundBtn = document.getElementById('btn-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
        soundBtn.title = soundEnabled ? '音效已開啟（點擊靜音）' : '音效已靜音（點擊開啟）';
        if (soundEnabled) playStepSound();
      });
    }

    // 建立彩帶專用透明畫布
    confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'confetti-canvas';
    document.body.appendChild(confettiCanvas);
    confettiCtx = confettiCanvas.getContext('2d');

    // 建立過關獎勵彈窗
    const modal = document.createElement('div');
    modal.id = 'reward-overlay';
    modal.className = 'reward-overlay';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="reward-card" id="reward-card">
        <div class="reward-burst">✨</div>
        <div class="reward-emoji" id="reward-emoji">🏆</div>
        <h2 class="reward-title" id="reward-title">太神啦！完全過關！</h2>
        <p class="reward-sub" id="reward-sub">你的每一步運算都超精準！</p>
        <div class="reward-star-gain" id="reward-star-gain">⭐ +1 運算之星</div>
        <button type="button" class="btn btn-accent" id="reward-close-btn" style="margin-top:14px;">繼續挑戰 →</button>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', hideModal);
    modal.querySelector('#reward-close-btn').addEventListener('click', hideModal);

    window.addEventListener('resize', resizeConfetti);
    resizeConfetti();
  }

  function resizeConfetti() {
    if (!confettiCanvas) return;
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    confettiCanvas.style.width = `${window.innerWidth}px`;
    confettiCanvas.style.height = `${window.innerHeight}px`;
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /** 單一步驟答對：清脆兩音「叮咚！」 */
  function playStepSound() {
    if (!soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(ctx, 587.33, now, 0.1, 0.12, 'triangle');        // D5
    playTone(ctx, 880.0, now + 0.09, 0.18, 0.14, 'triangle'); // A5
  }

  /** 整題過關：勝利大三和弦琶音！ */
  function playVictorySound() {
    if (!soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      playTone(ctx, freq, now + i * 0.08, i === 3 ? 0.42 : 0.14, 0.15, 'triangle');
    });
  }

  function playTone(ctx, freq, startTime, duration, volume, type) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** 單步驟答對的小慶祝（音效 + 小量彩花） */
  function stepSuccess() {
    if (document.body.getAttribute('data-mode') === 'teacher') return;
    playStepSound();
    spawnConfetti(26, false);
  }

  /** 整題過關的超強慶祝（彩帶煙火 + 勝利音效 + 閃亮獎章彈窗） */
  function problemVictory(isNewStar, totalStars) {
    if (document.body.getAttribute('data-mode') === 'teacher') return;
    playVictorySound();
    spawnConfetti(110, true);

    const pick = PRAISES[Math.floor(Math.random() * PRAISES.length)];
    const overlay = document.getElementById('reward-overlay');
    if (!overlay) return;

    document.getElementById('reward-emoji').textContent = pick.badge;
    document.getElementById('reward-title').textContent = pick.title;
    document.getElementById('reward-sub').textContent = pick.sub;
    document.getElementById('reward-star-gain').textContent = isNewStar
      ? `⭐ +1 運算之星（累計 ${totalStars} 顆）`
      : `⭐ 再次完美通關！（累計 ${totalStars} 顆）`;

    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');

    if (modalTimer) clearTimeout(modalTimer);
    modalTimer = setTimeout(hideModal, 2800);
  }

  function hideModal() {
    const overlay = document.getElementById('reward-overlay');
    if (!overlay) return;
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
    if (modalTimer) {
      clearTimeout(modalTimer);
      modalTimer = null;
    }
  }

  function spawnConfetti(count, dualCannon) {
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#a855f7', '#ec4899', '#facc15'];
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = 0; i < count; i++) {
      let x, y, vx, vy;
      if (dualCannon) {
        const fromLeft = i % 2 === 0;
        x = fromLeft ? w * 0.12 : w * 0.88;
        y = h * 0.72;
        vx = (fromLeft ? 1 : -1) * (4 + Math.random() * 9);
        vy = -(10 + Math.random() * 12);
      } else {
        x = w * 0.5 + (Math.random() - 0.5) * 260;
        y = h * 0.45;
        vx = (Math.random() - 0.5) * 9;
        vy = -(4 + Math.random() * 7);
      }

      particles.push({
        x,
        y,
        vx,
        vy,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: dualCannon ? 0.008 + Math.random() * 0.006 : 0.018 + Math.random() * 0.01,
        shape: Math.random() > 0.35 ? 'rect' : 'circle'
      });
    }

    if (!animFrame) {
      animFrame = requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32; // 重力
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > h + 40) {
        particles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      if (p.shape === 'rect') {
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        confettiCtx.fill();
      }
      confettiCtx.restore();
    }

    if (particles.length > 0) {
      animFrame = requestAnimationFrame(tickConfetti);
    } else {
      animFrame = null;
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  window.MathApp.celebrate = {
    init,
    stepSuccess,
    problemVictory
  };
})();
