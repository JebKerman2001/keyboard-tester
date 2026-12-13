(function () {
  'use strict';

  const Layouts = window.KeyboardLayouts;
  const Diagnostics = window.KeyboardDiagnostics;
  const AudioMod = window.KeyboardAudio;

  const engine = Diagnostics.createDiagnosticsEngine({
    chatterThresholdMs: 55,
    maxLogEntries: 120,
  });
  const audio = AudioMod.createAudioFeedback();

  let currentLayoutId = 'full-ansi';
  let currentOs = 'win';
  let selectedCode = null;

  const keyElements = new Map();
  const extraKeyElements = new Map();

  const el = {
    layoutSelect: document.getElementById('layout-select'),
    osSelect: document.getElementById('os-select'),
    thresholdSlider: document.getElementById('threshold-slider'),
    thresholdValue: document.getElementById('threshold-value'),
    soundBtn: document.getElementById('sound-btn'),
    lockBtn: document.getElementById('lock-btn'),
    lockStatus: document.getElementById('lock-status'),
    exportBtn: document.getElementById('export-btn'),
    resetBtn: document.getElementById('reset-btn'),
    keyboardContainer: document.getElementById('keyboard-container'),
    extraKeysSection: document.getElementById('extra-keys-section'),
    extraKeysGrid: document.getElementById('extra-keys-grid'),
    statProgress: document.getElementById('stat-progress'),
    statHeld: document.getElementById('stat-held'),
    statNkro: document.getElementById('stat-nkro'),
    statChatter: document.getElementById('stat-chatter'),
    statPresses: document.getElementById('stat-presses'),
    inspCode: document.getElementById('insp-code'),
    inspKey: document.getElementById('insp-key'),
    inspLocation: document.getElementById('insp-location'),
    inspPresses: document.getElementById('insp-presses'),
    inspChatter: document.getElementById('insp-chatter'),
    inspHold: document.getElementById('insp-hold'),
    inspInterval: document.getElementById('insp-interval'),
    inspMinInterval: document.getElementById('insp-min-interval'),
    eventLog: document.getElementById('event-log'),
  };

  function detectDefaultOs() {
    const plat = (navigator.platform || navigator.userAgent || '').toLowerCase();
    if (plat.includes('mac')) return 'mac';
    if (plat.includes('linux')) return 'linux';
    return 'win';
  }

  function locationLabel(loc) {
    if (loc === 1) return '1 (Left)';
    if (loc === 2) return '2 (Right)';
    if (loc === 3) return '3 (Numpad)';
    return '0 (Standard)';
  }

  function formatMs(val) {
    return typeof val === 'number' ? val.toFixed(1) + ' ms' : '-';
  }

  function createKeyButton(keyObj, labelText) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'keycap';
    btn.dataset.code = keyObj.code;
    if (keyObj.variant === 'iso-enter') {
      btn.classList.add('key-iso-enter');
    }

    if (keyObj.sub) {
      const subSpan = document.createElement('span');
      subSpan.className = 'key-sub';
      subSpan.textContent = keyObj.sub;
      btn.appendChild(subSpan);
    }

    const mainSpan = document.createElement('span');
    mainSpan.className = 'key-main';
    mainSpan.textContent = labelText;
    btn.appendChild(mainSpan);

    const badge = document.createElement('span');
    badge.className = 'key-badge';
    badge.hidden = true;
    btn.appendChild(badge);

    btn.addEventListener('click', function () {
      selectedCode = keyObj.code;
      updateAllKeyVisuals();
      updateInspector(keyObj.code);
      btn.blur();
    });

    return btn;
  }

  function renderKeyboard() {
    const layout = Layouts.getLayout(currentLayoutId);
    el.keyboardContainer.innerHTML = '';
    keyElements.clear();

    for (let s = 0; s < layout.sections.length; s++) {
      const section = layout.sections[s];
      const secEl = document.createElement('div');
      secEl.className = 'kb-section kb-section-' + section.id;
      secEl.style.gridTemplateColumns =
        'repeat(' + section.cols + ', calc(var(--unit-u) / 4))';
      secEl.style.gridTemplateRows =
        'repeat(' + section.rows + ', var(--unit-u))';

      for (let k = 0; k < section.keys.length; k++) {
        const keyObj = section.keys[k];
        const label = Layouts.resolveKeyLabel(keyObj, currentOs);
        const btn = createKeyButton(keyObj, label);
        btn.style.gridColumn = keyObj.x + 1 + ' / span ' + keyObj.w;
        btn.style.gridRow = keyObj.y + 1 + ' / span ' + keyObj.h;
        secEl.appendChild(btn);
        keyElements.set(keyObj.code, btn);
      }

      el.keyboardContainer.appendChild(secEl);
    }

    renderExtraKeys();
    updateAllKeyVisuals();
    updateSummary();
  }

  function renderExtraKeys() {
    const layoutCodes = Layouts.getLayoutCodes(currentLayoutId);
    const summary = engine.getSummary(layoutCodes);
    const extraCodes = summary.extraTestedCodes;

    el.extraKeysGrid.innerHTML = '';
    extraKeyElements.clear();

    if (extraCodes.length === 0) {
      el.extraKeysSection.classList.add('hidden');
      return;
    }

    el.extraKeysSection.classList.remove('hidden');
    for (let i = 0; i < extraCodes.length; i++) {
      const code = extraCodes[i];
      const btn = createKeyButton({ code, label: code }, code);
      el.extraKeysGrid.appendChild(btn);
      extraKeyElements.set(code, btn);
    }
  }

  function applyKeyVisual(btn, code) {
    const stats = engine.getKeyStats(code);
    btn.classList.remove(
      'state-active',
      'state-tested',
      'state-chatter',
      'is-selected'
    );

    if (selectedCode === code) {
      btn.classList.add('is-selected');
    }

    const badge = btn.querySelector('.key-badge');
    if (stats) {
      if (stats.pressed) {
        btn.classList.add('state-active');
      } else if (stats.chatterCount > 0) {
        btn.classList.add('state-chatter');
      } else if (stats.tested) {
        btn.classList.add('state-tested');
      }

      if (badge) {
        if (stats.chatterCount > 0) {
          badge.hidden = false;
          badge.textContent = '!' + stats.chatterCount;
        } else {
          badge.hidden = true;
          badge.textContent = '';
        }
      }
    } else if (badge) {
      badge.hidden = true;
      badge.textContent = '';
    }
  }

  function updateKeyVisual(code) {
    const btn = keyElements.get(code) || extraKeyElements.get(code);
    if (btn) {
      applyKeyVisual(btn, code);
    }
  }

  function updateAllKeyVisuals() {
    for (const [code, btn] of keyElements.entries()) {
      applyKeyVisual(btn, code);
    }
    for (const [code, btn] of extraKeyElements.entries()) {
      applyKeyVisual(btn, code);
    }
  }

  function updateSummary() {
    const layoutCodes = Layouts.getLayoutCodes(currentLayoutId);
    const summary = engine.getSummary(layoutCodes);
    const pct =
      summary.layoutTotal > 0
        ? Math.round((summary.testedInLayout / summary.layoutTotal) * 100)
        : 0;

    el.statProgress.textContent =
      summary.testedInLayout + ' / ' + summary.layoutTotal + ' (' + pct + '%)';
    el.statHeld.textContent = String(summary.activeCount);
    el.statNkro.textContent = String(summary.maxSimultaneous);
    el.statChatter.textContent = String(summary.totalChatter);
    el.statChatter.classList.toggle('has-chatter', summary.totalChatter > 0);
    el.statPresses.textContent = String(summary.totalPresses);
  }

  function updateInspector(code) {
    if (!code) {
      el.inspCode.textContent = '-';
      el.inspKey.textContent = '-';
      el.inspLocation.textContent = '-';
      el.inspPresses.textContent = '0';
      el.inspChatter.textContent = '0';
      el.inspHold.textContent = '-';
      el.inspInterval.textContent = '-';
      el.inspMinInterval.textContent = '-';
      return;
    }

    const stats = engine.getKeyStats(code);
    el.inspCode.textContent = code;
    if (!stats) {
      el.inspKey.textContent = '-';
      el.inspLocation.textContent = '-';
      el.inspPresses.textContent = '0';
      el.inspChatter.textContent = '0';
      el.inspHold.textContent = '-';
      el.inspInterval.textContent = '-';
      el.inspMinInterval.textContent = '-';
      return;
    }

    el.inspKey.textContent = stats.lastKey === ' ' ? '" " (Space)' : stats.lastKey || '-';
    el.inspLocation.textContent = locationLabel(stats.location);
    el.inspPresses.textContent = String(stats.pressCount);
    el.inspChatter.textContent = String(stats.chatterCount);
    el.inspHold.textContent = formatMs(stats.lastHoldMs);
    el.inspInterval.textContent = formatMs(stats.lastIntervalMs);
    el.inspMinInterval.textContent = formatMs(stats.minIntervalMs);
  }

  function renderLog() {
    const entries = engine.getLog();
    const frag = document.createDocumentFragment();
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const row = document.createElement('div');
      row.className = 'log-row log-' + entry.type;

      const typeCol = document.createElement('span');
      typeCol.textContent = entry.type.toUpperCase();

      const codeCol = document.createElement('span');
      codeCol.textContent = entry.code;

      const detailCol = document.createElement('span');
      const keyDisplay = entry.key === ' ' ? 'Space' : entry.key;
      if (entry.type === 'chatter') {
        detailCol.textContent =
          'key="' + keyDisplay + '" gap=' + entry.intervalMs.toFixed(1) + 'ms (CHATTER)';
      } else if (entry.type === 'up') {
        detailCol.textContent = entry.missedKeyDown
          ? 'key="' + keyDisplay + '" (keyup only)'
          : 'key="' + keyDisplay + '" hold=' + formatMs(entry.holdMs);
      } else {
        detailCol.textContent =
          'key="' +
          keyDisplay +
          '"' +
          (entry.intervalMs !== null ? ' gap=' + entry.intervalMs.toFixed(1) + 'ms' : '');
      }

      row.appendChild(typeCol);
      row.appendChild(codeCol);
      row.appendChild(detailCol);
      frag.appendChild(row);
    }
    el.eventLog.innerHTML = '';
    el.eventLog.appendChild(frag);
  }

  function handleKeyboardEvent(e, isDown) {
    e.preventDefault();
    e.stopPropagation();

    const code = e.code || e.key || 'Unknown';
    const payload = {
      code,
      key: e.key,
      location: e.location,
      repeat: e.repeat,
      timestamp: e.timeStamp || performance.now(),
    };

    if (isDown) {
      const res = engine.handleKeyDown(payload);
      if (res.ignoredRepeat) return;

      if (res.isChatter) {
        audio.playChatterAlert();
      } else {
        audio.playClick();
      }

      if (!keyElements.has(code) && !extraKeyElements.has(code)) {
        renderExtraKeys();
      }
      selectedCode = code;
      updateKeyVisual(code);
      updateAllKeyVisuals();
      updateSummary();
      updateInspector(code);
      renderLog();
    } else {
      const res = engine.handleKeyUp(payload);
      if (res.missedKeyDown) {
        audio.playClick();
        if (!keyElements.has(code) && !extraKeyElements.has(code)) {
          renderExtraKeys();
        }
        selectedCode = code;
        updateAllKeyVisuals();
      } else {
        updateKeyVisual(code);
      }
      updateSummary();
      if (selectedCode === code || res.missedKeyDown) {
        updateInspector(code);
      }
      renderLog();
    }
  }

  window.addEventListener(
    'keydown',
    function (e) {
      handleKeyboardEvent(e, true);
    },
    { capture: true }
  );

  window.addEventListener(
    'keyup',
    function (e) {
      handleKeyboardEvent(e, false);
    },
    { capture: true }
  );

  window.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  window.addEventListener('blur', function () {
    engine.releaseAll(performance.now());
    updateAllKeyVisuals();
    updateSummary();
  });

  el.layoutSelect.addEventListener('change', function () {
    currentLayoutId = el.layoutSelect.value;
    renderKeyboard();
    el.layoutSelect.blur();
  });

  el.osSelect.addEventListener('change', function () {
    currentOs = el.osSelect.value;
    renderKeyboard();
    el.osSelect.blur();
  });

  el.thresholdSlider.addEventListener('input', function () {
    const val = engine.setChatterThreshold(el.thresholdSlider.value);
    el.thresholdValue.textContent = String(val);
  });

  el.thresholdSlider.addEventListener('change', function () {
    el.thresholdSlider.blur();
  });

  el.soundBtn.addEventListener('click', function () {
    const next = audio.setEnabled(!audio.isEnabled());
    el.soundBtn.textContent = next ? 'Sound: On' : 'Sound: Off';
    el.soundBtn.classList.toggle('is-on', next);
    el.soundBtn.setAttribute('aria-pressed', String(next));
    el.soundBtn.blur();
  });

  async function toggleFullscreenLock() {
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
        if (navigator.keyboard && typeof navigator.keyboard.lock === 'function') {
          try {
            await navigator.keyboard.lock();
            el.lockStatus.textContent = 'Keyboard Lock active (hold Esc to exit)';
          } catch (err) {
            el.lockStatus.textContent = 'Fullscreen active (Keyboard Lock unavailable)';
          }
        } else {
          el.lockStatus.textContent = 'Fullscreen active';
        }
      } catch (err) {
        el.lockStatus.textContent = 'Fullscreen blocked by browser';
      }
    } else {
      if (navigator.keyboard && typeof navigator.keyboard.unlock === 'function') {
        navigator.keyboard.unlock();
      }
      await document.exitFullscreen().catch(function () {});
      el.lockStatus.textContent = '';
    }
    el.lockBtn.blur();
  }

  el.lockBtn.addEventListener('click', toggleFullscreenLock);

  document.addEventListener('fullscreenchange', function () {
    const active = Boolean(document.fullscreenElement);
    el.lockBtn.classList.toggle('is-on', active);
    if (!active) {
      if (navigator.keyboard && typeof navigator.keyboard.unlock === 'function') {
        navigator.keyboard.unlock();
      }
      el.lockStatus.textContent = '';
    }
  });

  el.exportBtn.addEventListener('click', function () {
    const layout = Layouts.getLayout(currentLayoutId);
    const report = engine.exportReport({
      id: layout.id,
      name: layout.name,
      os: currentOs,
      codes: Layouts.getLayoutCodes(currentLayoutId),
    });
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keyboard-test-report.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    el.exportBtn.blur();
  });

  el.resetBtn.addEventListener('click', function () {
    engine.reset();
    selectedCode = null;
    renderExtraKeys();
    updateAllKeyVisuals();
    updateSummary();
    updateInspector(null);
    renderLog();
    el.resetBtn.blur();
  });

  // Initialize defaults
  currentOs = detectDefaultOs();
  el.osSelect.value = currentOs;
  renderKeyboard();
})();
