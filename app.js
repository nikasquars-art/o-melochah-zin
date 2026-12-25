(() => {
  'use strict';

  /**
   * «Зин о мелочах!» — Ника Родионова, 2026
   * Exact structure:
   *   pos 0      : Front Cover alone (page-01.jpg) — NO preface audio
   *   pos 1..11  : Spreads 1..11 ALWAYS together (two pages side by side) + spread-01..11.mp3
   *   pos 12     : Back Cover alone (page-24.jpg)
   */
  const PAGE_ASPECT = 793.70135 / 1122.52002; // A4 portrait
  const FLIP_DURATION_MS = 820;

  const SPREADS = [
    { pos: 0, type: 'cover', left: null, right: 'assets/pages/page-01.jpg', audio: null, duration: 0, label: 'Обложка', pagesLabel: 'стр. 1' },
    { pos: 1, type: 'spread', left: 'assets/pages/page-02.jpg', right: 'assets/pages/page-03.jpg', audio: 'assets/audio/spread-01.mp3', duration: 72, label: 'Разворот 1', pagesLabel: 'стр. 2–3' },
    { pos: 2, type: 'spread', left: 'assets/pages/page-04.jpg', right: 'assets/pages/page-05.jpg', audio: 'assets/audio/spread-02.mp3', duration: 67, label: 'Разворот 2', pagesLabel: 'стр. 4–5' },
    { pos: 3, type: 'spread', left: 'assets/pages/page-06.jpg', right: 'assets/pages/page-07.jpg', audio: 'assets/audio/spread-03.mp3', duration: 54, label: 'Разворот 3', pagesLabel: 'стр. 6–7' },
    { pos: 4, type: 'spread', left: 'assets/pages/page-08.jpg', right: 'assets/pages/page-09.jpg', audio: 'assets/audio/spread-04.mp3', duration: 32, label: 'Разворот 4', pagesLabel: 'стр. 8–9' },
    { pos: 5, type: 'spread', left: 'assets/pages/page-10.jpg', right: 'assets/pages/page-11.jpg', audio: 'assets/audio/spread-05.mp3', duration: 104, label: 'Разворот 5', pagesLabel: 'стр. 10–11' },
    { pos: 6, type: 'spread', left: 'assets/pages/page-12.jpg', right: 'assets/pages/page-13.jpg', audio: 'assets/audio/spread-06.mp3', duration: 35, label: 'Разворот 6', pagesLabel: 'стр. 12–13' },
    { pos: 7, type: 'spread', left: 'assets/pages/page-14.jpg', right: 'assets/pages/page-15.jpg', audio: 'assets/audio/spread-07.mp3', duration: 60, label: 'Разворот 7', pagesLabel: 'стр. 14–15' },
    { pos: 8, type: 'spread', left: 'assets/pages/page-16.jpg', right: 'assets/pages/page-17.jpg', audio: 'assets/audio/spread-08.mp3', duration: 30, label: 'Разворот 8', pagesLabel: 'стр. 16–17' },
    { pos: 9, type: 'spread', left: 'assets/pages/page-18.jpg', right: 'assets/pages/page-19.jpg', audio: 'assets/audio/spread-09.mp3', duration: 30, label: 'Разворот 9', pagesLabel: 'стр. 18–19' },
    { pos: 10, type: 'spread', left: 'assets/pages/page-20.jpg', right: 'assets/pages/page-21.jpg', audio: 'assets/audio/spread-10.mp3', duration: 22, label: 'Разворот 10', pagesLabel: 'стр. 20–21' },
    { pos: 11, type: 'spread', left: 'assets/pages/page-22.jpg', right: 'assets/pages/page-23.jpg', audio: 'assets/audio/spread-11.mp3', duration: 43, label: 'Разворот 11', pagesLabel: 'стр. 22–23' },
    { pos: 12, type: 'end', left: 'assets/pages/page-24.jpg', right: null, audio: null, duration: 0, label: 'Финал', pagesLabel: 'стр. 24' },
  ];

  const AUDIO_SPREADS = SPREADS.slice(1, 12); // pos 1..11 (NO preface!)
  const MAX_POS = 12;

  // DOM references
  const body = document.body;
  const book = document.getElementById('book');
  const slotLeft = document.getElementById('slotLeft');
  const slotRight = document.getElementById('slotRight');
  const baseLeftImg = document.getElementById('baseLeftImg');
  const baseRightImg = document.getElementById('baseRightImg');
  const turningLeaf = document.getElementById('turningLeaf');
  const leafFrontImg = document.getElementById('leafFrontImg');
  const leafBackImg = document.getElementById('leafBackImg');
  const stackLeft = document.getElementById('stackLeft');
  const stackRight = document.getElementById('stackRight');
  const hitPrev = document.getElementById('hitPrev');
  const hitNext = document.getElementById('hitNext');

  const statusLabel = document.getElementById('statusLabel');
  const coverDuration = document.getElementById('coverDuration');
  const brandBtn = document.getElementById('brandBtn');
  const startWithAudioBtn = document.getElementById('startWithAudioBtn');
  const startSilentBtn = document.getElementById('startSilentBtn');
  const replayBtn = document.getElementById('replayBtn');
  const toCoverBtn = document.getElementById('toCoverBtn');

  const audio = document.getElementById('audioPlayer');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const muteBtn = document.getElementById('muteBtn');
  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const timelineShell = document.getElementById('timelineShell');
  const timelineTrack = document.getElementById('timelineTrack');
  const timelineSegments = document.getElementById('timelineSegments');
  const timelineLabels = document.getElementById('timelineLabels');
  const timelineThumb = document.getElementById('timelineThumb');
  const timelineTooltip = document.getElementById('timelineTooltip');

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const jumpCoverBtn = document.getElementById('jumpCoverBtn');
  const jumpEndBtn = document.getElementById('jumpEndBtn');
  const jumpForm = document.getElementById('jumpForm');
  const jumpInput = document.getElementById('jumpInput');
  const pagesMeta = document.getElementById('pagesMeta');

  const overviewBtn = document.getElementById('overviewBtn');
  const overviewModal = document.getElementById('overviewModal');
  const closeOverviewBtn = document.getElementById('closeOverviewBtn');
  const overviewGrid = document.getElementById('overviewGrid');

  const zoomBtn = document.getElementById('zoomBtn');
  const zoomModal = document.getElementById('zoomModal');
  const closeZoomBtn = document.getElementById('closeZoomBtn');
  const zoomSpread = document.getElementById('zoomSpread');
  const zoomLeftImg = document.getElementById('zoomLeftImg');
  const zoomRightImg = document.getElementById('zoomRightImg');
  const zoomCaption = document.getElementById('zoomCaption');

  const fullscreenBtn = document.getElementById('fullscreenBtn');

  // State
  let currentPos = 0;
  let loadedAudioPos = null;
  let isPlaying = false;
  let isFlipping = false;
  let flipTimer = null;
  let pendingFlip = null;
  let isDraggingTimeline = false;
  let rafId = null;

  // Helpers
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function getCumulativeStarts() {
    let acc = 0;
    return AUDIO_SPREADS.map((sp) => {
      const start = acc;
      acc += sp.duration;
      return start;
    });
  }

  function getTotalDuration() {
    return AUDIO_SPREADS.reduce((sum, sp) => sum + sp.duration, 0);
  }

  function globalTimeToSpread(globalSec) {
    const total = getTotalDuration();
    const clamped = Math.max(0, Math.min(total, globalSec));
    let acc = 0;
    for (let i = 0; i < AUDIO_SPREADS.length; i++) {
      const sp = AUDIO_SPREADS[i];
      if (clamped < acc + sp.duration || i === AUDIO_SPREADS.length - 1) {
        return { pos: sp.pos, localTime: Math.max(0, Math.min(sp.duration, clamped - acc)) };
      }
      acc += sp.duration;
    }
    return { pos: 1, localTime: 0 };
  }

  function spreadLocalToGlobal(pos, localSec) {
    if (pos <= 0) return 0;
    if (pos >= 12) return getTotalDuration();
    const starts = getCumulativeStarts();
    const sp = SPREADS[pos];
    return starts[pos - 1] + Math.max(0, Math.min(sp.duration, localSec || 0));
  }

  // Responsive exact pixel sizing so BOTH pages of every spread always fit cleanly together
  function updateBookDimensions() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 680;
    const headerH = isMobile ? 56 : 68;
    const dockH = isMobile ? 162 : 158;
    const sidePad = isMobile ? 20 : 88;
    const availH = Math.max(180, vh - headerH - dockH - (isMobile ? 16 : 32));
    const availW = Math.max(240, vw - sidePad);

    let pageH = availH;
    let pageW = pageH * PAGE_ASPECT;

    // Ensure full two-page spread always fits side by side
    if (pageW * 2 > availW) {
      pageW = availW / 2;
      pageH = pageW / PAGE_ASPECT;
    }

    pageW = Math.floor(Math.min(pageW, 540));
    pageH = Math.floor(pageW / PAGE_ASPECT);

    document.documentElement.style.setProperty('--page-w', `${pageW}px`);
    document.documentElement.style.setProperty('--page-h', `${pageH}px`);
  }

  // Preload adjacent pages + upcoming audio
  const preloadedImgs = new Set();
  function preloadImage(src) {
    if (!src || preloadedImgs.has(src)) return;
    preloadedImgs.add(src);
    const img = new Image();
    img.src = src;
  }

  let preloadAudioEl = null;
  function preloadNeighbors(pos) {
    for (let p = Math.max(0, pos - 1); p <= Math.min(MAX_POS, pos + 2); p++) {
      preloadImage(SPREADS[p].left);
      preloadImage(SPREADS[p].right);
    }
    const nextAudioPos = pos + 1;
    if (nextAudioPos >= 1 && nextAudioPos <= 11) {
      const nextSrc = SPREADS[nextAudioPos].audio;
      if (!preloadAudioEl) {
        preloadAudioEl = new Audio();
        preloadAudioEl.preload = 'auto';
      }
      if (preloadAudioEl.dataset.src !== nextSrc) {
        preloadAudioEl.dataset.src = nextSrc;
        preloadAudioEl.src = nextSrc;
        preloadAudioEl.load();
      }
    }
  }

  // Static book state helpers
  function setSlotImage(slot, img, src, alt) {
    if (src) {
      img.src = src;
      img.alt = alt || '';
      slot.classList.remove('is-empty');
    } else {
      img.removeAttribute('src');
      img.alt = '';
      slot.classList.add('is-empty');
    }
  }

  function applyBookClass(pos) {
    book.classList.remove('pos-cover', 'pos-spread', 'pos-end');
    body.classList.remove('state-cover', 'state-spread', 'state-end');
    if (pos === 0) {
      book.classList.add('pos-cover');
      body.classList.add('state-cover');
    } else if (pos === MAX_POS) {
      book.classList.add('pos-end');
      body.classList.add('state-end');
    } else {
      book.classList.add('pos-spread');
      body.classList.add('state-spread');
    }
  }

  function updatePaperStacks(pos) {
    if (pos === 0) {
      stackLeft.style.width = '0px';
      stackLeft.style.opacity = '0';
      stackRight.style.width = '11px';
      stackRight.style.opacity = '1';
    } else if (pos === MAX_POS) {
      stackLeft.style.width = '11px';
      stackLeft.style.opacity = '1';
      stackRight.style.width = '0px';
      stackRight.style.opacity = '0';
    } else {
      const leftW = Math.max(2, Math.round((pos / 11) * 10));
      const rightW = Math.max(2, Math.round(((11 - pos) / 11) * 10));
      stackLeft.style.width = `${leftW}px`;
      stackLeft.style.opacity = '1';
      stackRight.style.width = `${rightW}px`;
      stackRight.style.opacity = '1';
    }
  }

  function renderStaticSpread(pos) {
    const sp = SPREADS[pos];
    applyBookClass(pos);
    updatePaperStacks(pos);
    setSlotImage(slotLeft, baseLeftImg, sp.left, sp.left ? `${sp.label} — левая страница` : '');
    setSlotImage(slotRight, baseRightImg, sp.right, sp.right ? `${sp.label} — правая страница` : '');
  }

  function updateUI() {
    const sp = SPREADS[currentPos];
    statusLabel.textContent = sp.pos >= 1 && sp.pos <= 11
      ? `Разворот ${String(sp.pos).padStart(2, '0')} / 11`
      : sp.label;

    if (document.activeElement !== jumpInput) {
      jumpInput.value = String(currentPos);
    }
    pagesMeta.textContent = sp.pagesLabel;

    prevBtn.disabled = currentPos === 0;
    nextBtn.disabled = currentPos === MAX_POS;
    hitPrev.disabled = currentPos === 0;
    hitNext.disabled = currentPos === MAX_POS;

    jumpCoverBtn.classList.toggle('is-active', currentPos === 0);
    jumpEndBtn.classList.toggle('is-active', currentPos === MAX_POS);

    // Highlight active segment on overview grid & labels
    document.querySelectorAll('.tl-label').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.pos) === currentPos);
    });
    document.querySelectorAll('.ov-card').forEach((el) => {
      el.classList.toggle('is-current', Number(el.dataset.pos) === currentPos);
    });

    updateTimelineVisual();
  }

  // Segmented timeline builder
  function buildTimeline() {
    const total = getTotalDuration();
    coverDuration.textContent = formatTime(total);
    timeTotal.textContent = formatTime(total);

    timelineSegments.innerHTML = '';
    timelineLabels.innerHTML = '';

    AUDIO_SPREADS.forEach((sp) => {
      const pct = (sp.duration / total) * 100;

      const seg = document.createElement('div');
      seg.className = 'tl-seg';
      seg.dataset.pos = String(sp.pos);
      seg.style.flex = `${pct} 0 0%`;
      const fill = document.createElement('div');
      fill.className = 'tl-seg-fill';
      seg.appendChild(fill);
      timelineSegments.appendChild(seg);

      const lbl = document.createElement('span');
      lbl.className = 'tl-label';
      lbl.dataset.pos = String(sp.pos);
      lbl.style.flex = `${pct} 0 0%`;
      lbl.textContent = String(sp.pos);
      lbl.title = `${sp.label} (${formatTime(sp.duration)})`;
      lbl.addEventListener('click', (e) => {
        e.stopPropagation();
        goTo(sp.pos, { autoplay: isPlaying || currentPos === 0 || currentPos === MAX_POS, localTime: 0 });
      });
      timelineLabels.appendChild(lbl);
    });

    // Sync overview duration labels if grid was already rendered
    document.querySelectorAll('.ov-card').forEach((card) => {
      const p = Number(card.dataset.pos);
      const sp = SPREADS[p];
      const durEl = card.querySelector('.ov-dur');
      if (sp && sp.audio && durEl) durEl.textContent = formatTime(sp.duration);
    });

    updateTimelineVisual();
  }

  function renderTimelineAtGlobalSec(globalSec) {
    const total = getTotalDuration();
    const clamped = Math.max(0, Math.min(total, globalSec));
    const pct = total > 0 ? (clamped / total) * 100 : 0;

    let acc = 0;
    const segEls = timelineSegments.querySelectorAll('.tl-seg');
    AUDIO_SPREADS.forEach((sp, i) => {
      const seg = segEls[i];
      if (seg) {
        const fill = seg.firstElementChild;
        const localFrac = sp.duration > 0 ? Math.max(0, Math.min(1, (clamped - acc) / sp.duration)) : 0;
        if (fill) fill.style.width = `${localFrac * 100}%`;
        seg.classList.toggle('is-active', clamped >= acc && clamped < acc + sp.duration);
      }
      acc += sp.duration;
    });

    timelineThumb.style.left = `${pct}%`;
    timelineTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeCurrent.textContent = formatTime(clamped);
  }

  function updateTimelineVisual() {
    const localSec = loadedAudioPos === currentPos ? (audio.currentTime || 0) : 0;
    renderTimelineAtGlobalSec(spreadLocalToGlobal(currentPos, localSec));
  }

  function startRafLoop() {
    if (rafId) return;
    const tick = () => {
      if (!isDraggingTimeline) {
        updateTimelineVisual();
      }
      if (isPlaying) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopRafLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setPlayingState(playing) {
    isPlaying = playing;
    body.classList.toggle('is-playing', playing);
    playPauseBtn.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести звук');
    if (playing) startRafLoop();
    else stopRafLoop();
  }

  // Audio control for a given spread (NO preface!)
  function syncAudioToSpread(pos, localTime = 0, shouldPlay = false) {
    if (pos === 0 || pos === MAX_POS) {
      audio.pause();
      setPlayingState(false);
      if (pos === 0) {
        loadedAudioPos = null;
        audio.removeAttribute('src');
      }
      updateTimelineVisual();
      return;
    }

    const sp = SPREADS[pos];
    const targetSrc = sp.audio;

    const applySeekAndPlay = () => {
      try {
        if (Math.abs((audio.currentTime || 0) - localTime) > 0.12) {
          audio.currentTime = Math.max(0, Math.min(audio.duration || sp.duration, localTime));
        }
      } catch (_) {
        // Seek deferred until metadata is ready
      }
      if (shouldPlay) {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => setPlayingState(true))
            .catch(() => setPlayingState(false));
        } else {
          setPlayingState(true);
        }
      } else {
        audio.pause();
        setPlayingState(false);
      }
      updateTimelineVisual();
    };

    if (loadedAudioPos !== pos) {
      loadedAudioPos = pos;
      audio.src = targetSrc;
      const onReady = () => {
        audio.removeEventListener('loadedmetadata', onReady);
        if (Number.isFinite(audio.duration) && audio.duration > 0 && Math.abs(audio.duration - sp.duration) > 0.5) {
          sp.duration = audio.duration;
          buildTimeline();
        }
        try {
          audio.currentTime = Math.max(0, Math.min(audio.duration || sp.duration, localTime));
        } catch (_) {}
        updateTimelineVisual();
      };
      audio.addEventListener('loadedmetadata', onReady);
      audio.load();
      applySeekAndPlay();
    } else {
      applySeekAndPlay();
    }
  }

  // Smooth 3D physical page-turn transition between ANY two positions
  function goTo(targetPos, options = {}) {
    const dest = Math.max(0, Math.min(MAX_POS, Number(targetPos)));
    const { autoplay = isPlaying, localTime = 0, instant = false } = options;

    if (dest === currentPos && !instant) {
      if (options.forceAudioSync) {
        syncAudioToSpread(dest, localTime, autoplay);
      }
      return;
    }

    // If a flip is already running, finish it instantly and queue the new one
    if (isFlipping) {
      finishActiveFlip();
    }

    const fromPos = currentPos;
    const fromSp = SPREADS[fromPos];
    const toSp = SPREADS[dest];
    const isForward = dest > fromPos;

    // Immediately switch audio so soundtrack matches the turning spread cleanly
    currentPos = dest;
    preloadNeighbors(dest);
    syncAudioToSpread(dest, localTime, autoplay && dest >= 1 && dest <= 11);
    updateUI();

    if (instant) {
      renderStaticSpread(dest);
      return;
    }

    // Configure 3D flip layers
    isFlipping = true;
    body.classList.add('is-flipping');
    book.classList.add('is-animating');
    turningLeaf.classList.remove('anim-forward', 'anim-backward');
    book.classList.remove('anim-forward', 'anim-backward');

    if (isForward) {
      // Base left stays old left; base right becomes new right; turning leaf carries old right -> new left
      setSlotImage(slotLeft, baseLeftImg, fromSp.left, '');
      setSlotImage(slotRight, baseRightImg, toSp.right, '');
      leafFrontImg.src = fromSp.right || '';
      leafBackImg.src = toSp.left || '';
    } else {
      // Base left becomes new left; base right stays old right; turning leaf carries new right -> old left
      setSlotImage(slotLeft, baseLeftImg, toSp.left, '');
      setSlotImage(slotRight, baseRightImg, fromSp.right, '');
      leafFrontImg.src = toSp.right || '';
      leafBackImg.src = fromSp.left || '';
    }

    // Show leaf and trigger layout reflow before starting CSS animations
    turningLeaf.classList.add('visible');
    void turningLeaf.offsetWidth;

    applyBookClass(dest);
    updatePaperStacks(dest);
    turningLeaf.classList.add(isForward ? 'anim-forward' : 'anim-backward');
    book.classList.add(isForward ? 'anim-forward' : 'anim-backward');

    pendingFlip = () => {
      turningLeaf.classList.remove('visible', 'anim-forward', 'anim-backward');
      book.classList.remove('is-animating', 'anim-forward', 'anim-backward');
      body.classList.remove('is-flipping');
      renderStaticSpread(currentPos);
      isFlipping = false;
      pendingFlip = null;
      if (!zoomModal.hidden) updateZoomModal();
    };

    flipTimer = window.setTimeout(finishActiveFlip, FLIP_DURATION_MS + 30);
  }

  function finishActiveFlip() {
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }
    if (pendingFlip) pendingFlip();
  }

  // Audio player events
  audio.addEventListener('ended', () => {
    if (currentPos >= 1 && currentPos < 11) {
      goTo(currentPos + 1, { autoplay: true, localTime: 0 });
    } else if (currentPos === 11) {
      // End of Spread 11 -> smoothly close onto Back Cover (page 24 alone)
      goTo(12, { autoplay: false });
    }
  });

  audio.addEventListener('play', () => setPlayingState(true));
  audio.addEventListener('pause', () => {
    if (!isFlipping) setPlayingState(false);
  });

  audio.addEventListener('timeupdate', () => {
    if (!isDraggingTimeline) updateTimelineVisual();
  });

  // Play/Pause button
  function togglePlay() {
    if (currentPos === 0) {
      goTo(1, { autoplay: true, localTime: 0 });
      return;
    }
    if (currentPos === MAX_POS) {
      goTo(1, { autoplay: true, localTime: 0 });
      return;
    }
    if (audio.paused) {
      syncAudioToSpread(currentPos, audio.currentTime || 0, true);
    } else {
      audio.pause();
      setPlayingState(false);
    }
  }

  playPauseBtn.addEventListener('click', togglePlay);

  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    body.classList.toggle('is-muted', audio.muted);
    muteBtn.setAttribute('aria-label', audio.muted ? 'Включить звук' : 'Выключить звук');
  });

  // Cover & End CTA buttons
  startWithAudioBtn.addEventListener('click', () => goTo(1, { autoplay: true, localTime: 0 }));
  startSilentBtn.addEventListener('click', () => goTo(1, { autoplay: false, localTime: 0 }));
  replayBtn.addEventListener('click', () => goTo(1, { autoplay: true, localTime: 0 }));
  toCoverBtn.addEventListener('click', () => goTo(0, { autoplay: false }));
  brandBtn.addEventListener('click', () => goTo(0, { autoplay: false }));

  // Page Plate navigation
  prevBtn.addEventListener('click', () => goTo(currentPos - 1));
  nextBtn.addEventListener('click', () => goTo(currentPos + 1));
  hitPrev.addEventListener('click', () => goTo(currentPos - 1));
  hitNext.addEventListener('click', () => goTo(currentPos + 1));
  jumpCoverBtn.addEventListener('click', () => goTo(0, { autoplay: false }));
  jumpEndBtn.addEventListener('click', () => goTo(MAX_POS, { autoplay: false }));

  function submitJumpInput() {
    const raw = jumpInput.value.trim().toLowerCase();
    let target = NaN;
    if (raw === 'о' || raw === 'обл' || raw === 'обложка' || raw === 'cover') {
      target = 0;
    } else if (raw === 'ф' || raw === 'финал' || raw === 'конец' || raw === 'end') {
      target = MAX_POS;
    } else {
      target = parseInt(raw, 10);
    }
    if (Number.isFinite(target)) {
      const clamped = Math.max(0, Math.min(MAX_POS, target));
      goTo(clamped, { autoplay: isPlaying && clamped >= 1 && clamped <= 11 });
    }
    jumpInput.value = String(currentPos);
    jumpInput.blur();
  }

  jumpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitJumpInput();
  });

  jumpInput.addEventListener('focus', () => jumpInput.select());
  jumpInput.addEventListener('blur', () => {
    jumpInput.value = String(currentPos);
  });

  // Timeline scrubbing (pointer events for mouse & touch)
  function getPointerRatio(clientX) {
    const rect = timelineTrack.getBoundingClientRect();
    if (!rect.width) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }

  function updateTooltipAt(ratio) {
    const total = getTotalDuration();
    const globalSec = ratio * total;
    const { pos, localTime } = globalTimeToSpread(globalSec);
    const sp = SPREADS[pos];
    timelineTooltip.style.left = `${ratio * 100}%`;
    timelineTooltip.textContent = `${sp.label} · ${formatTime(localTime)} / ${formatTime(sp.duration)}`;
  }

  function previewScrub(ratio) {
    const total = getTotalDuration();
    renderTimelineAtGlobalSec(ratio * total);
    updateTooltipAt(ratio);
  }

  function commitScrub(ratio) {
    const total = getTotalDuration();
    const { pos, localTime } = globalTimeToSpread(ratio * total);
    const shouldPlay = isPlaying || currentPos === 0 || currentPos === MAX_POS;
    goTo(pos, { autoplay: shouldPlay, localTime, forceAudioSync: true });
  }

  timelineTrack.addEventListener('pointerenter', () => timelineShell.classList.add('is-hovering'));
  timelineTrack.addEventListener('pointerleave', () => {
    if (!isDraggingTimeline) timelineShell.classList.remove('is-hovering');
  });

  timelineTrack.addEventListener('pointermove', (e) => {
    const ratio = getPointerRatio(e.clientX);
    if (isDraggingTimeline) {
      previewScrub(ratio);
    } else {
      updateTooltipAt(ratio);
    }
  });

  timelineTrack.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    isDraggingTimeline = true;
    timelineShell.classList.add('is-dragging');
    timelineTrack.setPointerCapture(e.pointerId);
    previewScrub(getPointerRatio(e.clientX));
  });

  timelineTrack.addEventListener('pointerup', (e) => {
    if (!isDraggingTimeline) return;
    isDraggingTimeline = false;
    timelineShell.classList.remove('is-dragging');
    try { timelineTrack.releasePointerCapture(e.pointerId); } catch (_) {}
    commitScrub(getPointerRatio(e.clientX));
  });

  timelineTrack.addEventListener('pointercancel', () => {
    isDraggingTimeline = false;
    timelineShell.classList.remove('is-dragging');
    updateTimelineVisual();
  });

  // Contact-sheet Overview Modal
  function buildOverviewGrid() {
    overviewGrid.innerHTML = '';
    SPREADS.forEach((sp) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ov-card';
      card.dataset.pos = String(sp.pos);

      const thumb = document.createElement('div');
      thumb.className = 'ov-thumb';

      const spreadBox = document.createElement('div');
      spreadBox.className = 'ov-spread';

      if (sp.left) {
        const imgL = document.createElement('img');
        imgL.src = sp.left;
        imgL.loading = 'lazy';
        imgL.alt = `${sp.label} — левая`;
        spreadBox.appendChild(imgL);
      }
      if (sp.right) {
        const imgR = document.createElement('img');
        imgR.src = sp.right;
        imgR.loading = 'lazy';
        imgR.alt = `${sp.label} — правая`;
        spreadBox.appendChild(imgR);
      }
      thumb.appendChild(spreadBox);

      const meta = document.createElement('div');
      meta.className = 'ov-meta';
      const title = document.createElement('span');
      title.textContent = sp.type === 'spread' ? `${String(sp.pos).padStart(2, '0')} · ${sp.label}` : sp.label;
      const dur = document.createElement('span');
      dur.className = 'ov-dur';
      dur.textContent = sp.audio ? formatTime(sp.duration) : sp.pagesLabel;
      meta.appendChild(title);
      meta.appendChild(dur);

      card.appendChild(thumb);
      card.appendChild(meta);
      card.addEventListener('click', () => {
        closeOverview();
        goTo(sp.pos, { autoplay: isPlaying && sp.type === 'spread', localTime: 0 });
      });

      overviewGrid.appendChild(card);
    });
  }

  function openOverview() {
    if (!overviewGrid.children.length) buildOverviewGrid();
    overviewModal.hidden = false;
    updateUI();
  }

  function closeOverview() {
    overviewModal.hidden = true;
  }

  overviewBtn.addEventListener('click', openOverview);
  closeOverviewBtn.addEventListener('click', closeOverview);
  overviewModal.addEventListener('click', (e) => {
    if (e.target === overviewModal) closeOverview();
  });

  // Zoom Lightbox
  function updateZoomModal() {
    const sp = SPREADS[currentPos];
    const isSingle = !sp.left || !sp.right;
    zoomSpread.classList.toggle('is-single', isSingle);
    if (sp.left) {
      zoomLeftImg.src = sp.left;
      zoomLeftImg.hidden = false;
    } else {
      zoomLeftImg.hidden = true;
    }
    if (sp.right) {
      zoomRightImg.src = sp.right;
      zoomRightImg.hidden = false;
    } else {
      zoomRightImg.hidden = true;
    }
    zoomCaption.textContent = `${sp.label} · ${sp.pagesLabel}`;
  }

  function openZoom() {
    updateZoomModal();
    zoomModal.hidden = false;
  }

  function closeZoom() {
    zoomModal.hidden = true;
  }

  zoomBtn.addEventListener('click', openZoom);
  closeZoomBtn.addEventListener('click', closeZoom);
  zoomModal.addEventListener('click', (e) => {
    if (e.target === zoomModal || e.target.id === 'zoomStage') closeZoom();
  });

  // Fullscreen toggle
  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const inInput = document.activeElement === jumpInput;
    if (inInput) {
      if (e.key === 'Escape') {
        jumpInput.value = String(currentPos);
        jumpInput.blur();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (!zoomModal.hidden) closeZoom();
      else if (!overviewModal.hidden) closeOverview();
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(currentPos + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(currentPos - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
      muteBtn.click();
    } else if (e.key === 'g' || e.key === 'G' || e.key === 'п' || e.key === 'П') {
      if (overviewModal.hidden) openOverview();
      else closeOverview();
    } else if (e.key === 'z' || e.key === 'Z' || e.key === 'я' || e.key === 'Я') {
      if (zoomModal.hidden) openZoom();
      else closeZoom();
    } else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
      fullscreenBtn.click();
    }
  });

  // Touch swipe on stage
  let touchStartX = null;
  let touchStartY = null;
  book.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  book.addEventListener('touchend', (e) => {
    if (touchStartX === null || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goTo(currentPos + 1);
      else goTo(currentPos - 1);
    }
  }, { passive: true });

  // Probe exact MP3 durations in the background for dead-on proportional timeline segments
  function probeExactDurations() {
    AUDIO_SPREADS.forEach((sp, idx) => {
      setTimeout(() => {
        const probe = new Audio();
        probe.preload = 'metadata';
        probe.addEventListener('loadedmetadata', () => {
          if (Number.isFinite(probe.duration) && probe.duration > 0) {
            const changed = Math.abs(probe.duration - sp.duration) > 0.25;
            sp.duration = probe.duration;
            if (changed) buildTimeline();
          }
          probe.removeAttribute('src');
        }, { once: true });
        probe.src = sp.audio;
      }, idx * 90);
    });
  }

  // Initialize
  window.addEventListener('resize', updateBookDimensions);
  updateBookDimensions();
  buildTimeline();
  renderStaticSpread(0);
  updateUI();
  preloadNeighbors(0);
  probeExactDurations();
})();
