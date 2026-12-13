# Group 4 Presentation Notes

**Project:** Secant-to-Tangent: An Interactive Web Explorer for the Derivative  
**University:** Green International University  
**Group Members:** Khadija Sehar, Wali Usman, Areeba Ashraf, Habibullah

## Suggested Division of Presentation

1. **Introduction & Problem Statement (Member 1)**
   - Introduce the core idea: connecting average rate of change (secant slope) to instantaneous rate of change (tangent slope).
   - Explain why static textbook diagrams make limits hard to picture and why a mobile-ready interactive tool was needed.

2. **Mathematical Theory & Worked Example (Member 2)**
   - Present the difference quotient `[f(a + h) - f(a)] / h` and limit definition `f'(a) = lim_{h->0} [f(a + h) - f(a)] / h`.
   - Walk through `f(x) = x²` at `a = 2` on the Worked Example section (`f'(2) = 4`, tangent `y = 4x - 4`).

3. **Live Demonstration of the Graph Explorer (Member 3)**
   - Select `x²`, set `a = 1`, `h = 1`, and press **Play** to show the secant line rotating onto the tangent line.
   - Show the **Difference Quotient Table** converging as `h` shrinks from `1` to `0.01` and `-0.1`.
   - Demonstrate edge cases: setting `h = 0` (no division by zero), and testing `ln(x)` or `1/x` domain protection.

4. **Technical Architecture, Testing & Mobile Compatibility (Member 4)**
   - Explain the modular structure (`math-engine.js`, `graph.js`, `app.js`) and custom Canvas plotting.
   - Highlight the 18 SymPy-verified mathematical test cases (18/18 passed) and responsive testing from `320px` to `1440px`.
