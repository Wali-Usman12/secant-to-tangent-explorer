# Secant-to-Tangent: An Interactive Web Explorer for the Derivative

**Calculus Group 4 — Green International University**  
Group Members: Khadija Sehar, Wali Usman, Areeba Ashraf, Habibullah

## Overview

An interactive, mobile-friendly educational web application that visually and mathematically demonstrates how a secant line through `A = (a, f(a))` and `B = (a + h, f(a + h))` approaches the tangent line at `A` as `h → 0`.

### Features
- **8 Functions:** `x²`, `x³`, `sin(x)`, `cos(x)`, `eˣ`, `ln(x)`, `√x`, `1/x` (trigonometric functions use radians).
- **Exact Analytical Derivatives & Independent Difference Quotient:** Live updates for `f(a)`, `f(a + h)`, `h`, `[f(a + h) − f(a)] / h`, `f'(a)`, and the tangent line equation.
- **Interactive HTML5 Canvas Graph:** High-DPI rendering, pan/drag, wheel/button zoom, discontinuity-safe plotting, and Play/Pause/Reset animation of `h → 0`.
- **Dynamic Difference Quotient Table:** Evaluates `h ∈ {1, 0.5, 0.1, 0.01, -0.1, -0.5, -1}` for the current function and point.
- **Mobile Compatible:** Tested across `320px` to `1440px` viewports with touch support and zero horizontal overflow.

## Quick Start (Local Computer)

1. Open a terminal in the project folder.
2. Run the included local network server:
   ```bash
   python serve.py
   ```
3. Open `http://localhost:8000` in your browser.

## Opening on an Android Phone (Same Wi-Fi)

See [docs/Mobile_Access_Guide.md](docs/Mobile_Access_Guide.md) for step-by-step instructions.

## Free GitHub Pages Deployment

See [docs/GitHub_Pages_Deployment.md](docs/GitHub_Pages_Deployment.md) to host the site on a free public HTTPS URL.

## Mathematical Verification

Run the SymPy verification suite:
```bash
python scripts/verify_math.py
```
Outputs are saved to `tests/math_test_cases.csv` and `tests/test_report.md`.
