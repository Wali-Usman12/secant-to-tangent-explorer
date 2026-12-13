# Technical Explanation: How the Interactive Graph Works

1. **High-DPI Canvas & Responsive Sizing (`ResizeObserver`)**:  
   The graph uses an HTML5 `<canvas>` element inside a responsive container. A `ResizeObserver` watches the container's CSS dimensions and multiplies them by `window.devicePixelRatio` so lines, axes, and labels stay crisp on both desktop monitors and high-density smartphone screens.

2. **Coordinate Mapping**:  
   The graph maintains a mathematical viewport `{ xMin, xMax, yMin, yMax }`. Helper functions `worldToCanvasX(x)` and `worldToCanvasY(y)` linearly map mathematical coordinates `(x, y)` to pixel coordinates `(px, py)` (with the Y-axis inverted to match screen coordinates).

3. **Discontinuity-Safe Function Plotting**:  
   The plotter samples `max(400, width * 1.5)` points across `[xMin, xMax]`. Before drawing a segment, it checks `fn.isDomainValid(x)` and detects large vertical jumps (`|y - prevY| > 1.2 * ySpan`) or sign changes across `x = 0` for `1/x`. Whenever a discontinuity or undefined region is encountered, the current path ends and a new `beginPath()` starts on the valid side—preventing false vertical asymptote lines.

4. **Secant, Tangent, and Rise/Run Rendering**:  
   - **Tangent Line:** Drawn through `(a, f(a))` using the exact analytical derivative `f'(a)` from `js/math-engine.js`.
   - **Secant Line:** Drawn through `(a, f(a))` with slope `[f(a + h) - f(a)] / h` when `h != 0`.
   - **Rise/Run Triangle:** Dashed guide lines connect `(a, f(a)) → (a + h, f(a)) → (a + h, f(a + h))` to illustrate `h` and `Δy`.

5. **Play Animation (`requestAnimationFrame`)**:  
   Clicking **Play** runs an exponential decay loop `h_next = h * exp(-1.15 * dt)` via `requestAnimationFrame`, updating the canvas and all live calculations every frame until `|h| < 0.004`, at which point `h` snaps to `0` and stops cleanly without dividing by zero.
