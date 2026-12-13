import {
  FUNCTIONS,
  computeState,
  computeTableRows,
  formatNum,
  formatTangentEquation
} from './math-engine.js';
import { DerivativeGraph } from './graph.js';

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Explorer State
  let currentFn = 'x2';
  let currentA = 1;
  let currentH = 1;
  let animFrameId = null;
  let isPlaying = false;
  let lastTimestamp = null;

  // DOM Elements
  const fnButtonsContainer = document.getElementById('fn-selector');
  const aSlider = document.getElementById('a-slider');
  const aInput = document.getElementById('a-input');
  const hSlider = document.getElementById('h-slider');
  const hInput = document.getElementById('h-input');
  const hPresetBtns = document.querySelectorAll('.h-preset-btn');

  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnReset = document.getElementById('btn-reset');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnResetView = document.getElementById('btn-reset-view');

  const statusBanner = document.getElementById('graph-status-banner');
  const domainInfo = document.getElementById('domain-info');
  const derivFormulaBadge = document.getElementById('deriv-formula-badge');

  // Live calculation outputs
  const outFa = document.getElementById('val-fa');
  const outFah = document.getElementById('val-fah');
  const outH = document.getElementById('val-h');
  const outDq = document.getElementById('val-dq');
  const outDeriv = document.getElementById('val-deriv');
  const outTangentPointSlope = document.getElementById('val-tangent-ps');
  const outTangentSlopeInt = document.getElementById('val-tangent-si');
  const dqTableBody = document.getElementById('dq-table-body');

  // Initialize main graph
  const mainCanvas = document.getElementById('main-graph-canvas');
  const graph = new DerivativeGraph(mainCanvas, {
    fnKey: currentFn,
    a: currentA,
    h: currentH,
    interactive: true
  });

  // Initialize worked example static/live graph (f(x)=x^2, a=2, h=1)
  const workedCanvas = document.getElementById('worked-graph-canvas');
  if (workedCanvas) {
    const workedState = computeState('x2', 2, 1);
    const workedGraph = new DerivativeGraph(workedCanvas, {
      fnKey: 'x2',
      a: 2,
      h: 1,
      state: workedState,
      interactive: false
    });
    workedGraph.viewport = { xMin: -0.5, xMax: 4.5, yMin: -1, yMax: 10.5 };
    workedGraph.draw();
  }

  function stopAnimation() {
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    isPlaying = false;
    lastTimestamp = null;
    btnPlay.disabled = false;
    btnPause.disabled = true;
    btnPlay.classList.remove('is-active');
  }

  function updateSliderRangesForFunction(fnKey) {
    if (fnKey === 'ln') {
      aSlider.min = '0.2';
      aSlider.max = '5';
      aSlider.step = '0.05';
    } else if (fnKey === 'sqrt') {
      aSlider.min = '0';
      aSlider.max = '6';
      aSlider.step = '0.05';
    } else if (fnKey === 'inv') {
      aSlider.min = '-4';
      aSlider.max = '4';
      aSlider.step = '0.05';
    } else {
      aSlider.min = '-3';
      aSlider.max = '3';
      aSlider.step = '0.05';
    }
  }

  function syncInputs() {
    aSlider.value = String(Math.min(Math.max(currentA, Number(aSlider.min)), Number(aSlider.max)));
    aInput.value = Number.isFinite(currentA) ? String(parseFloat(currentA.toFixed(4))) : '';
    hSlider.value = String(Math.min(Math.max(currentH, Number(hSlider.min)), Number(hSlider.max)));
    hInput.value = Number.isFinite(currentH) ? String(parseFloat(currentH.toFixed(4))) : '';

    // Highlight active function button
    const fnBtns = fnButtonsContainer.querySelectorAll('.fn-btn');
    fnBtns.forEach((btn) => {
      const active = btn.dataset.fn === currentFn;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Highlight active h preset if exact match
    hPresetBtns.forEach((btn) => {
      const val = parseFloat(btn.dataset.h);
      btn.classList.toggle('is-active', Math.abs(val - currentH) < 1e-6);
    });
  }

  function renderCalculations(state) {
    const fn = FUNCTIONS[currentFn];
    domainInfo.textContent = `Domain: ${fn.domainText}`;
    derivFormulaBadge.textContent = fn.derivativeLabel;

    if (!state.validA) {
      statusBanner.textContent = state.error;
      statusBanner.className = 'status-banner is-error';
      outFa.textContent = 'Undefined';
      outFah.textContent = 'Undefined';
      outH.textContent = formatNum(currentH, 4);
      outDq.textContent = 'Undefined';
      outDeriv.textContent = 'Undefined';
      outTangentPointSlope.textContent = 'Undefined';
      outTangentSlopeInt.textContent = 'Undefined';
      return;
    }

    outFa.textContent = formatNum(state.fa, 4);
    outH.textContent = formatNum(currentH, 4);

    if (state.validDerivA) {
      outDeriv.textContent = formatNum(state.derivA, 4);
      const eq = formatTangentEquation(currentA, state.fa, state.derivA);
      outTangentPointSlope.textContent = eq.pointSlope;
      outTangentSlopeInt.textContent = eq.slopeIntercept;
    } else {
      outDeriv.textContent = 'Undefined';
      outTangentPointSlope.textContent = 'Undefined';
      outTangentSlopeInt.textContent = 'Undefined';
    }

    if (!state.validB) {
      statusBanner.textContent = state.error;
      statusBanner.className = 'status-banner is-error';
      outFah.textContent = 'Undefined';
      outDq.textContent = 'Undefined';
      return;
    }

    outFah.textContent = formatNum(state.fbh, 4);

    if (state.isHZero) {
      outDq.textContent = state.validDerivA
        ? `Undefined (0/0); limit = ${formatNum(state.derivA, 4)}`
        : 'Undefined (h = 0)';
      statusBanner.textContent =
        'h = 0: Point B coincides with Point A. The secant line has reached the tangent line limit.';
      statusBanner.className = 'status-banner is-info';
    } else if (state.error) {
      outDq.textContent = formatNum(state.diffQuotient, 5);
      statusBanner.textContent = state.error;
      statusBanner.className = 'status-banner is-warning';
    } else if (!state.validDerivA && state.derivError) {
      outDq.textContent = formatNum(state.diffQuotient, 5);
      statusBanner.textContent = state.derivError;
      statusBanner.className = 'status-banner is-warning';
    } else {
      outDq.textContent = formatNum(state.diffQuotient, 5);
      statusBanner.textContent = '';
      statusBanner.className = 'status-banner is-hidden';
    }
  }

  function renderTable() {
    const rows = computeTableRows(currentFn, currentA);
    dqTableBody.innerHTML = '';

    rows.forEach((row) => {
      const tr = document.createElement('tr');
      const isNearZero = Math.abs(row.h) <= 0.1001;
      if (isNearZero) {
        tr.classList.add('is-near-zero');
      }
      if (Math.abs(row.h - currentH) < 1e-6) {
        tr.classList.add('is-selected-row');
      }

      const tdH = document.createElement('td');
      tdH.textContent = formatNum(row.h, 2);

      const tdXb = document.createElement('td');
      tdXb.textContent = row.xB !== null ? formatNum(row.xB, 3) : '—';

      const tdDq = document.createElement('td');
      tdDq.textContent = row.valid ? formatNum(row.dq, 6) : 'Out of domain';

      tr.appendChild(tdH);
      tr.appendChild(tdXb);
      tr.appendChild(tdDq);

      tr.title = `Click to set h = ${row.h}`;
      tr.addEventListener('click', () => {
        stopAnimation();
        currentH = row.h;
        updateAll(false);
      });

      dqTableBody.appendChild(tr);
    });
  }

  function updateAll(resetViewport = false) {
    const state = computeState(currentFn, currentA, currentH);
    syncInputs();
    renderCalculations(state);
    renderTable();
    graph.setData(currentFn, currentA, currentH, state, resetViewport);
  }

  function loadExample(fnKey, a, h, scrollToExplorer = true) {
    stopAnimation();
    currentFn = fnKey;
    currentA = a;
    currentH = h;
    updateSliderRangesForFunction(currentFn);
    updateAll(true);
    if (scrollToExplorer) {
      document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Event Listeners: Function buttons
  fnButtonsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.fn-btn');
    if (!btn) return;
    const fnKey = btn.dataset.fn;
    if (!FUNCTIONS[fnKey]) return;
    stopAnimation();
    currentFn = fnKey;
    currentA = FUNCTIONS[fnKey].defaultA;
    currentH = FUNCTIONS[fnKey].defaultH;
    updateSliderRangesForFunction(currentFn);
    updateAll(true);
  });

  // Event Listeners: a slider & input
  aSlider.addEventListener('input', () => {
    stopAnimation();
    currentA = parseFloat(aSlider.value);
    updateAll(false);
  });

  aInput.addEventListener('input', () => {
    stopAnimation();
    const val = parseFloat(aInput.value);
    currentA = Number.isNaN(val) ? NaN : val;
    const state = computeState(currentFn, currentA, currentH);
    renderCalculations(state);
    renderTable();
    graph.setData(currentFn, currentA, currentH, state, false);
    if (Number.isFinite(currentA)) {
      aSlider.value = String(Math.min(Math.max(currentA, Number(aSlider.min)), Number(aSlider.max)));
    }
  });

  // Event Listeners: h slider & input
  hSlider.addEventListener('input', () => {
    stopAnimation();
    currentH = parseFloat(hSlider.value);
    updateAll(false);
  });

  hInput.addEventListener('input', () => {
    stopAnimation();
    const val = parseFloat(hInput.value);
    currentH = Number.isNaN(val) ? NaN : val;
    const state = computeState(currentFn, currentA, currentH);
    renderCalculations(state);
    renderTable();
    graph.setData(currentFn, currentA, currentH, state, false);
    if (Number.isFinite(currentH)) {
      hSlider.value = String(Math.min(Math.max(currentH, Number(hSlider.min)), Number(hSlider.max)));
    }
  });

  // Quick h preset buttons
  hPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAnimation();
      currentH = parseFloat(btn.dataset.h);
      updateAll(false);
    });
  });

  // Play / Pause / Reset
  btnPlay.addEventListener('click', () => {
    if (isPlaying) return;
    if (!Number.isFinite(currentA) || !FUNCTIONS[currentFn].isDomainValid(currentA)) return;

    if (!Number.isFinite(currentH) || Math.abs(currentH) < 0.005) {
      currentH = 1;
    }

    isPlaying = true;
    btnPlay.disabled = true;
    btnPause.disabled = false;
    btnPlay.classList.add('is-active');
    lastTimestamp = null;

    const stepAnimation = (timestamp) => {
      if (!isPlaying) return;
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;

      // Exponentially decay h toward 0 so the approach near 0 is clearly visible
      const decay = Math.exp(-1.15 * dt);
      const nextH = currentH * decay;

      if (Math.abs(nextH) < 0.004) {
        currentH = 0;
        updateAll(false);
        stopAnimation();
        return;
      }

      currentH = nextH;
      updateAll(false);
      animFrameId = requestAnimationFrame(stepAnimation);
    };

    animFrameId = requestAnimationFrame(stepAnimation);
  });

  btnPause.addEventListener('click', () => {
    stopAnimation();
  });

  btnReset.addEventListener('click', () => {
    loadExample('x2', 1, 1, false);
  });

  btnZoomIn.addEventListener('click', () => graph.zoomIn());
  btnZoomOut.addEventListener('click', () => graph.zoomOut());
  btnResetView.addEventListener('click', () => graph.resetView());

  // Example buttons (in Worked Example and Examples section)
  document.querySelectorAll('[data-load-example]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fnKey = btn.dataset.fn;
      const a = parseFloat(btn.dataset.a);
      const h = parseFloat(btn.dataset.h);
      loadExample(fnKey, a, h, true);
    });
  });

  // Initial render
  updateSliderRangesForFunction(currentFn);
  updateAll(true);
});
