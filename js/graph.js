import { FUNCTIONS, formatNum } from './math-engine.js';

export class DerivativeGraph {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.interactive = options.interactive !== false;

    this.fnKey = options.fnKey || 'x2';
    this.a = options.a ?? 1;
    this.h = options.h ?? 1;
    this.state = options.state || null;

    const vp = FUNCTIONS[this.fnKey].defaultViewport;
    this.viewport = { ...vp };

    this.isDragging = false;
    this.dragStart = null;
    this.viewportStart = null;

    this.width = 600;
    this.height = 420;
    this.dpr = window.devicePixelRatio || 1;

    this._setupResizeObserver();
    if (this.interactive) {
      this._setupPointerEvents();
    }
  }

  _setupResizeObserver() {
    const updateSize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = window.devicePixelRatio || 1;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.draw();
    };

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(updateSize);
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', updateSize);
    }
    updateSize();
  }

  _setupPointerEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.isDragging = true;
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.viewportStart = { ...this.viewport };
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.style.cursor = 'grabbing';
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging || !this.dragStart) return;
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      const xSpan = this.viewportStart.xMax - this.viewportStart.xMin;
      const ySpan = this.viewportStart.yMax - this.viewportStart.yMin;
      const worldDx = (dx / this.width) * xSpan;
      const worldDy = (dy / this.height) * ySpan;

      this.viewport.xMin = this.viewportStart.xMin - worldDx;
      this.viewport.xMax = this.viewportStart.xMax - worldDx;
      this.viewport.yMin = this.viewportStart.yMin + worldDy;
      this.viewport.yMax = this.viewportStart.yMax + worldDy;
      this.draw();
    });

    const endDrag = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.dragStart = null;
      this.viewportStart = null;
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch (_) {
        // Ignore if pointer capture already released
      }
      this.canvas.style.cursor = 'grab';
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 0.88 : 1.14;
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const wx = this.canvasToWorldX(px);
        const wy = this.canvasToWorldY(py);
        this.zoomAt(factor, wx, wy);
      },
      { passive: false }
    );
  }

  setData(fnKey, a, h, state, resetViewport = false) {
    const fnChanged = this.fnKey !== fnKey;
    this.fnKey = fnKey;
    this.a = a;
    this.h = h;
    this.state = state;
    if (resetViewport || fnChanged) {
      this.resetView();
    } else {
      this.draw();
    }
  }

  resetView() {
    const fn = FUNCTIONS[this.fnKey];
    this.viewport = { ...fn.defaultViewport };
    // Ensure point A is comfortably visible if user chose a far-away a
    if (this.state && this.state.validA) {
      const fa = this.state.fa;
      const xSpan = this.viewport.xMax - this.viewport.xMin;
      const ySpan = this.viewport.yMax - this.viewport.yMin;
      if (this.a < this.viewport.xMin + xSpan * 0.1 || this.a > this.viewport.xMax - xSpan * 0.1) {
        this.viewport.xMin = this.a - xSpan / 2;
        this.viewport.xMax = this.a + xSpan / 2;
      }
      if (
        Number.isFinite(fa) &&
        (fa < this.viewport.yMin + ySpan * 0.1 || fa > this.viewport.yMax - ySpan * 0.1)
      ) {
        this.viewport.yMin = fa - ySpan / 2;
        this.viewport.yMax = fa + ySpan / 2;
      }
    }
    this.draw();
  }

  zoomIn() {
    const cx = (this.viewport.xMin + this.viewport.xMax) / 2;
    const cy = (this.viewport.yMin + this.viewport.yMax) / 2;
    this.zoomAt(0.75, cx, cy);
  }

  zoomOut() {
    const cx = (this.viewport.xMin + this.viewport.xMax) / 2;
    const cy = (this.viewport.yMin + this.viewport.yMax) / 2;
    this.zoomAt(1.33, cx, cy);
  }

  zoomAt(factor, wx, wy) {
    const xSpan = this.viewport.xMax - this.viewport.xMin;
    const ySpan = this.viewport.yMax - this.viewport.yMin;
    // Prevent extreme zoom-in or zoom-out
    if (factor < 1 && (xSpan < 0.02 || ySpan < 0.02)) return;
    if (factor > 1 && (xSpan > 500 || ySpan > 500)) return;

    this.viewport.xMin = wx - (wx - this.viewport.xMin) * factor;
    this.viewport.xMax = wx + (this.viewport.xMax - wx) * factor;
    this.viewport.yMin = wy - (wy - this.viewport.yMin) * factor;
    this.viewport.yMax = wy + (this.viewport.yMax - wy) * factor;
    this.draw();
  }

  worldToCanvasX(x) {
    return ((x - this.viewport.xMin) / (this.viewport.xMax - this.viewport.xMin)) * this.width;
  }

  worldToCanvasY(y) {
    return (
      this.height -
      ((y - this.viewport.yMin) / (this.viewport.yMax - this.viewport.yMin)) * this.height
    );
  }

  canvasToWorldX(px) {
    return this.viewport.xMin + (px / this.width) * (this.viewport.xMax - this.viewport.xMin);
  }

  canvasToWorldY(py) {
    return (
      this.viewport.yMin + ((this.height - py) / this.height) * (this.viewport.yMax - this.viewport.yMin)
    );
  }

  _niceStep(span, targetTicks = 8) {
    const rawStep = span / targetTicks;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / pow10;
    let niceNorm = 1;
    if (norm < 1.5) niceNorm = 1;
    else if (norm < 3) niceNorm = 2;
    else if (norm < 7) niceNorm = 5;
    else niceNorm = 10;
    return niceNorm * pow10;
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, this.width, this.height);

    this._drawGridAndAxes(ctx);
    this._drawFunctionCurve(ctx);

    if (this.state && this.state.validA) {
      this._drawRiseRun(ctx);
      this._drawTangentLine(ctx);
      this._drawSecantLine(ctx);
      this._drawPoints(ctx);
    }

    ctx.restore();
  }

  _drawGridAndAxes(ctx) {
    const { xMin, xMax, yMin, yMax } = this.viewport;
    const targetTicksX = this.width < 420 ? 5 : 8;
    const targetTicksY = this.height < 320 ? 5 : 7;
    const stepX = this._niceStep(xMax - xMin, targetTicksX);
    const stepY = this._niceStep(yMax - yMin, targetTicksY);

    // Minor/major grid lines
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#EFECE4';

    const startX = Math.ceil(xMin / stepX) * stepX;
    for (let x = startX; x <= xMax; x += stepX) {
      const px = this.worldToCanvasX(x);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, this.height);
      ctx.stroke();
    }

    const startY = Math.ceil(yMin / stepY) * stepY;
    for (let y = startY; y <= yMax; y += stepY) {
      const py = this.worldToCanvasY(y);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(this.width, py);
      ctx.stroke();
    }

    // Main axes
    ctx.strokeStyle = '#B8AD96';
    ctx.lineWidth = 1.5;

    const zeroX = this.worldToCanvasX(0);
    const zeroY = this.worldToCanvasY(0);

    if (zeroX >= 0 && zeroX <= this.width) {
      ctx.beginPath();
      ctx.moveTo(zeroX, 0);
      ctx.lineTo(zeroX, this.height);
      ctx.stroke();
    }
    if (zeroY >= 0 && zeroY <= this.height) {
      ctx.beginPath();
      ctx.moveTo(0, zeroY);
      ctx.lineTo(this.width, zeroY);
      ctx.stroke();
    }

    // Tick labels
    ctx.fillStyle = '#5C5F54';
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const labelY = Math.min(Math.max(zeroY + 14, 14), this.height - 6);
    const labelX = Math.min(Math.max(zeroX - 8, 28), this.width - 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = startX; x <= xMax; x += stepX) {
      if (Math.abs(x) < stepX * 0.01) continue;
      const px = this.worldToCanvasX(x);
      if (px < 18 || px > this.width - 18) continue;
      ctx.fillText(formatNum(x, 2), px, Math.min(Math.max(zeroY + 5, 4), this.height - 16));
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = startY; y <= yMax; y += stepY) {
      if (Math.abs(y) < stepY * 0.01) continue;
      const py = this.worldToCanvasY(y);
      if (py < 12 || py > this.height - 12) continue;
      ctx.fillText(formatNum(y, 2), labelX, py);
    }

    // Origin label
    if (zeroX > 16 && zeroX < this.width - 10 && zeroY > 10 && zeroY < this.height - 16) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('0', zeroX - 5, zeroY + 4);
    }
  }

  _drawFunctionCurve(ctx) {
    const fn = FUNCTIONS[this.fnKey];
    const { xMin, xMax, yMin, yMax } = this.viewport;
    const ySpan = yMax - yMin;
    const samples = Math.max(400, Math.round(this.width * 1.5));
    const dx = (xMax - xMin) / samples;

    ctx.strokeStyle = '#30332C';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    let drawing = false;
    let prevY = null;

    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = xMin + i * dx;
      if (!fn.isDomainValid(x)) {
        if (drawing) {
          ctx.stroke();
          ctx.beginPath();
          drawing = false;
        }
        prevY = null;
        continue;
      }

      const y = fn.eval(x);
      if (!Number.isFinite(y)) {
        if (drawing) {
          ctx.stroke();
          ctx.beginPath();
          drawing = false;
        }
        prevY = null;
        continue;
      }

      // Break path across vertical asymptotes (like 1/x at x=0)
      if (prevY !== null && Math.abs(y - prevY) > ySpan * 1.2) {
        if (drawing) {
          ctx.stroke();
          ctx.beginPath();
          drawing = false;
        }
      }

      // Also explicitly break 1/x if crossing 0 between samples
      if (this.fnKey === 'inv' && i > 0) {
        const prevX = x - dx;
        if ((prevX < 0 && x > 0) || (prevX > 0 && x < 0)) {
          if (drawing) {
            ctx.stroke();
            ctx.beginPath();
            drawing = false;
          }
        }
      }

      const px = this.worldToCanvasX(x);
      const py = this.worldToCanvasY(y);

      if (!drawing) {
        ctx.moveTo(px, py);
        drawing = true;
      } else {
        ctx.lineTo(px, py);
      }
      prevY = y;
    }

    if (drawing) {
      ctx.stroke();
    }
  }

  _drawLineByPointAndSlope(ctx, x0, y0, slope, color, lineWidth, dashed = false) {
    if (!Number.isFinite(slope) || !Number.isFinite(y0)) return;
    const { xMin, xMax } = this.viewport;
    const x1 = xMin - (xMax - xMin) * 0.2;
    const x2 = xMax + (xMax - xMin) * 0.2;
    const y1 = y0 + slope * (x1 - x0);
    const y2 = y0 + slope * (x2 - x0);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) {
      ctx.setLineDash([6, 4]);
    }
    ctx.beginPath();
    ctx.moveTo(this.worldToCanvasX(x1), this.worldToCanvasY(y1));
    ctx.lineTo(this.worldToCanvasX(x2), this.worldToCanvasY(y2));
    ctx.stroke();
    ctx.restore();
  }

  _drawRiseRun(ctx) {
    const st = this.state;
    if (!st.validB || st.isHZero) return;

    const ax = this.worldToCanvasX(this.a);
    const ay = this.worldToCanvasY(st.fa);
    const bx = this.worldToCanvasX(st.xB);
    const by = this.worldToCanvasY(st.fbh);

    ctx.save();
    ctx.strokeStyle = '#8C7A5B';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);

    // Horizontal run (a, f(a)) -> (a+h, f(a))
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, ay);
    // Vertical rise (a+h, f(a)) -> (a+h, f(a+h))
    ctx.lineTo(bx, by);
    ctx.stroke();

    // Label h if wide enough
    if (Math.abs(bx - ax) > 36) {
      ctx.fillStyle = '#5C523E';
      ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = by < ay ? 'top' : 'bottom';
      ctx.fillText(`h = ${formatNum(this.h, 3)}`, (ax + bx) / 2, ay + (by < ay ? 4 : -4));
    }
    ctx.restore();
  }

  _drawTangentLine(ctx) {
    const st = this.state;
    if (!st.validDerivA) return;
    this._drawLineByPointAndSlope(ctx, this.a, st.fa, st.derivA, '#556B2F', 2.4, false);
  }

  _drawSecantLine(ctx) {
    const st = this.state;
    if (!st.validB || st.isHZero || st.diffQuotient === null) return;
    this._drawLineByPointAndSlope(ctx, this.a, st.fa, st.diffQuotient, '#B85028', 2.2, false);
  }

  _drawPoints(ctx) {
    const st = this.state;
    const ax = this.worldToCanvasX(this.a);
    const ay = this.worldToCanvasY(st.fa);

    // Draw Point B first so A sits on top when h is tiny
    if (st.validB && !st.isHZero) {
      const bx = this.worldToCanvasX(st.xB);
      const by = this.worldToCanvasY(st.fbh);
      this._drawMarker(ctx, bx, by, '#B85028', 'B', bx >= ax ? 10 : -22, by >= ay ? 16 : -10);
    }

    this._drawMarker(ctx, ax, ay, '#556B2F', 'A', -20, -10);
  }

  _drawMarker(ctx, px, py, color, label, offsetX, offsetY) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Label pill
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#30332C';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lx = Math.min(Math.max(px + offsetX, 8), this.width - 20);
    const ly = Math.min(Math.max(py + offsetY, 12), this.height - 12);
    ctx.fillText(label, lx, ly);
    ctx.restore();
  }
}
