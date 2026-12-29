/* ==========================================================================
   stepEngine.js — 通用「互動示範」與「步驟式例題」引擎
   支援：逐行展開、逐格檢核、錯因診斷提示、三階提示梯、老師一鍵揭曉
   ========================================================================== */
(function () {
  window.MathApp = window.MathApp || {};

  /**
   * 渲染「互動示範」卡片（課本示範拆成微步驟，點一步開一步）
   */
  function mountDemo(container, config) {
    let revealedCount = 1;

    function render() {
      const stepsHtml = config.steps
        .map((st, idx) => {
          const isVisible = idx < revealedCount;
          const isCurrent = idx === revealedCount - 1 && revealedCount < config.steps.length;
          return `
            <div class="step-row ${isVisible ? (isCurrent ? 'active' : 'done') : 'locked'}">
              <div class="step-header">
                <span class="step-label">
                  <span class="step-num-dot">${idx + 1}</span>
                  ${st.title}
                </span>
                ${st.tag ? `<span class="card-badge badge-demo">${st.tag}</span>` : ''}
              </div>
              <div class="step-body">${st.html}</div>
              ${st.note ? `<div class="step-feedback hint show" style="margin-top:8px;">💡 ${st.note}</div>` : ''}
            </div>
          `;
        })
        .join('');

      const allShown = revealedCount >= config.steps.length;

      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="card-badge badge-demo">📘 課本示範</span>
              <h3 class="card-title">${config.title}</h3>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${revealedCount > 1 ? `<button type="button" class="btn btn-outline btn-sm" data-demo="prev">← 返回上一步</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" data-demo="reset">重新演示</button>
              ${!allShown ? `<button type="button" class="btn btn-soft btn-sm" data-demo="all">全部展開</button>` : ''}
            </div>
          </div>

          <div class="problem-box ${config.yunlin ? 'yunlin' : ''}">
            ${config.context ? `<p class="problem-context">${config.context}</p>` : ''}
            <div class="problem-eq">${config.problemHtml}</div>
          </div>

          <div class="step-list">${stepsHtml}</div>

          <div class="step-actions" style="margin-top:16px;">
            ${revealedCount > 1 ? `<button type="button" class="btn btn-outline" data-demo="prev-bottom">← 返回上一步</button>` : ''}
            ${
              !allShown
                ? `<button type="button" class="btn btn-primary" data-demo="next">下一步：${config.steps[revealedCount].actionLabel || config.steps[revealedCount].title} →</button>`
                : `<div class="step-feedback ok show" style="margin-top:0; flex:1;">🎉 示範完成！接著往下動手挑戰例題吧！</div>`
            }
          </div>
        </div>
      `;

      const nextBtn = container.querySelector('[data-demo="next"]');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          revealedCount = Math.min(config.steps.length, revealedCount + 1);
          render();
        });
      }

      container.querySelectorAll('[data-demo="prev"], [data-demo="prev-bottom"]').forEach((btn) => {
        btn.addEventListener('click', function () {
          revealedCount = Math.max(1, revealedCount - 1);
          render();
        });
      });

      container.querySelector('[data-demo="reset"]').addEventListener('click', function () {
        revealedCount = 1;
        render();
      });

      const allBtn = container.querySelector('[data-demo="all"]');
      if (allBtn) {
        allBtn.addEventListener('click', function () {
          revealedCount = config.steps.length;
          render();
        });
      }
    }

    render();
  }

  /**
   * 渲染「步驟式引導例題」卡片（學生逐步運算、即時錯因回饋、三階提示）
   * config:
   * - id: string (用於記錄完成星等)
   * - badgeText, badgeClass, title, yunlin, context, problemHtml
   * - steps: Array of {
   *     title: string,
   *     renderBody: (state) => htmlString (含 <input class="math-input" data-field="k"> 或按鈕),
   *     fields: { [fieldName]: { accept: string|string[], diagnose?: (val) => string|null, answerDisplay: string } },
   *     hints: [h1, h2, h3],
   *     successText?: string
   *   }
   * - completeHtml?: string (完成後的總結或驗算區塊)
   */
  function mountGuidedExample(container, config) {
    let currentStep = 0;
    const stepStates = config.steps.map(() => ({
      done: false,
      hintLevel: 0,
      values: {},
      feedback: null // { type: 'ok'|'err'|'hint', text: string }
    }));

    function render() {
      const isCompleted = window.MathApp.progress.isDone(config.id);

      const stepsHtml = config.steps
        .map((st, idx) => {
          const stState = stepStates[idx];
          const isLocked = idx > currentStep && !stState.done;
          const isActive = idx === currentStep && !stState.done;
          const rowClass = isLocked ? 'locked' : stState.done ? 'done' : 'active';

          return `
            <div class="step-row ${rowClass}" data-step-idx="${idx}">
              <div class="step-header">
                <span class="step-label">
                  <span class="step-num-dot">${stState.done ? '✓' : idx + 1}</span>
                  ${st.title}
                </span>
                ${stState.done ? `<span style="color:var(--success); font-weight:800; font-size:0.86rem;">完成</span>` : ''}
              </div>

              <div class="step-body">${st.renderBody(stState)}</div>

              ${
                isActive
                  ? `
                <div class="step-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-action="check-step" data-step-idx="${idx}">檢查這一步</button>
                  ${
                    st.hints && st.hints.length > 0
                      ? `<button type="button" class="btn btn-outline btn-sm" data-action="hint-step" data-step-idx="${idx}">💡 提示 (${stState.hintLevel}/${st.hints.length})</button>`
                      : ''
                  }
                </div>
                <div class="teacher-reveal-bar">
                  <button type="button" class="btn btn-accent btn-sm" data-action="teacher-reveal" data-step-idx="${idx}">📽️ 老師揭曉這一步</button>
                </div>
              `
                  : ''
              }

              ${
                stState.feedback
                  ? `<div class="step-feedback ${stState.feedback.type} show">${stState.feedback.text}</div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      const allDone = stepStates.every((s) => s.done);

      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="card-badge ${config.badgeClass || 'badge-example'}">${config.badgeText || '✏️ 互動例題'}</span>
              <h3 class="card-title">${config.title}</h3>
              ${isCompleted ? `<span class="status-badge ready">⭐ 已過關</span>` : ''}
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${currentStep > 0 || allDone ? `<button type="button" class="btn btn-outline btn-sm" data-ex="prev">← 返回上一步</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" data-ex="reset">重做這題</button>
            </div>
          </div>

          <div class="problem-box ${config.yunlin ? 'yunlin' : ''}">
            ${config.context ? `<p class="problem-context">${config.context}</p>` : ''}
            <div class="problem-eq">${config.problemHtml}</div>
          </div>

          <div class="step-list">${stepsHtml}</div>

          ${
            allDone
              ? `
            <div class="step-feedback ok show" style="margin-top:16px;">
              🌟 太棒了！你親手完成了所有運算步驟！
              ${config.completeHtml ? `<div style="margin-top:8px;">${config.completeHtml}</div>` : ''}
            </div>
          `
              : ''
          }

          ${window.MathApp.scratchpad ? window.MathApp.scratchpad.getShellHtml(config.id) : ''}
        </div>
      `;

      if (window.MathApp.scratchpad) {
        window.MathApp.scratchpad.hydrate(container);
      }

      // 還原輸入值並綁定狀態
      config.steps.forEach((st, idx) => {
        const row = container.querySelector(`.step-row[data-step-idx="${idx}"]`);
        if (!row) return;
        const stState = stepStates[idx];

        row.querySelectorAll('.math-input').forEach((inp) => {
          const fname = inp.dataset.field;
          if (stState.values[fname] !== undefined) {
            inp.value = stState.values[fname];
          }
          if (stState.done) {
            inp.disabled = true;
            inp.classList.add('correct');
          } else {
            inp.addEventListener('input', function () {
              stState.values[fname] = inp.value;
              inp.classList.remove('wrong');
            });
          }
        });
      });

      // 綁定按鈕事件
      container.querySelectorAll('[data-action="check-step"]').forEach((btn) => {
        btn.addEventListener('click', function () {
          const idx = Number(btn.dataset.stepIdx);
          checkStep(idx);
        });
      });

      container.querySelectorAll('[data-action="hint-step"]').forEach((btn) => {
        btn.addEventListener('click', function () {
          const idx = Number(btn.dataset.stepIdx);
          const st = config.steps[idx];
          const stState = stepStates[idx];
          if (!st.hints || st.hints.length === 0) return;
          const nextLvl = Math.min(st.hints.length, stState.hintLevel + 1);
          stState.hintLevel = nextLvl;
          stState.feedback = {
            type: 'hint',
            text: `💡 提示 ${nextLvl}/${st.hints.length}：${st.hints[nextLvl - 1]}`
          };
          render();
        });
      });

      container.querySelectorAll('[data-action="teacher-reveal"]').forEach((btn) => {
        btn.addEventListener('click', function () {
          const idx = Number(btn.dataset.stepIdx);
          const st = config.steps[idx];
          const stState = stepStates[idx];
          Object.keys(st.fields).forEach((fname) => {
            stState.values[fname] = st.fields[fname].answerDisplay;
          });
          stState.done = true;
          stState.feedback = {
            type: 'ok',
            text: st.successText || '已展開本步驟解答。'
          };
          if (idx === currentStep && currentStep < config.steps.length - 1) {
            currentStep++;
          }
          window.MathApp.keyboard.close();
          render();
        });
      });

      const prevExBtn = container.querySelector('[data-ex="prev"]');
      if (prevExBtn) {
        prevExBtn.addEventListener('click', function () {
          // 若全部完成，退回最後一步；否則退回前一步
          const targetIdx = allDone ? config.steps.length - 1 : Math.max(0, currentStep - 1);
          for (let i = targetIdx; i < config.steps.length; i++) {
            stepStates[i].done = false;
            stepStates[i].feedback = null;
          }
          currentStep = targetIdx;
          window.MathApp.keyboard.close();
          render();
        });
      }

      container.querySelector('[data-ex="reset"]').addEventListener('click', function () {
        currentStep = 0;
        stepStates.forEach((s) => {
          s.done = false;
          s.hintLevel = 0;
          s.values = {};
          s.feedback = null;
        });
        window.MathApp.keyboard.close();
        render();
      });
    }

    function checkStep(idx) {
      const st = config.steps[idx];
      const stState = stepStates[idx];
      const row = container.querySelector(`.step-row[data-step-idx="${idx}"]`);
      let allCorrect = true;
      let diagMsg = null;

      Object.keys(st.fields).forEach((fname) => {
        const spec = st.fields[fname];
        const inp = row.querySelector(`.math-input[data-field="${fname}"]`);
        const val = inp ? inp.value : stState.values[fname] || '';
        stState.values[fname] = val;

        const ok = window.MathApp.math.isAnswerMatch(val, spec.accept, spec.allowNumericEquiv);
        if (!ok) {
          allCorrect = false;
          if (inp) inp.classList.add('wrong');
          if (!diagMsg && spec.diagnose) {
            diagMsg = spec.diagnose(window.MathApp.math.normalizeInput(val));
          }
        }
      });

      if (allCorrect) {
        stState.done = true;
        stState.feedback = {
          type: 'ok',
          text: st.successText || '✅ 答對了！繼續下一步！'
        };
        if (idx === currentStep && currentStep < config.steps.length - 1) {
          currentStep++;
        }
        window.MathApp.keyboard.close();

        if (stepStates.every((s) => s.done)) {
          window.MathApp.progress.markDone(config.id);
        } else if (window.MathApp.celebrate) {
          window.MathApp.celebrate.stepSuccess();
        }
        render();
      } else {
        stState.feedback = {
          type: 'err',
          text: diagMsg || '這一步還差一點點喔！檢查一下正負號或計算過程，也可以按「💡 提示」。'
        };
        const fbEl = row.querySelector('.step-feedback');
        if (fbEl) {
          fbEl.className = 'step-feedback err show';
          fbEl.innerHTML = stState.feedback.text;
        } else {
          render();
        }
      }
    }

    render();
  }

  window.MathApp.stepEngine = {
    mountDemo,
    mountGuidedExample
  };
})();
