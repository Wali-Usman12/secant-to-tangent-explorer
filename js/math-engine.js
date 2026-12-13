/**
 * Mathematical engine for Secant-to-Tangent: Interactive Derivative Explorer.
 * All trigonometric functions operate in radians.
 */

export const FUNCTIONS = {
  x2: {
    id: 'x2',
    label: 'f(x) = x²',
    shortName: 'x²',
    derivativeLabel: "f'(x) = 2x",
    defaultA: 1,
    defaultH: 1,
    domainText: 'All real numbers (−∞, ∞)',
    defaultViewport: { xMin: -4, xMax: 4, yMin: -2, yMax: 10 },
    eval: (x) => x * x,
    deriv: (x) => 2 * x,
    isDomainValid: (x) => Number.isFinite(x),
    isDerivValid: (x) => Number.isFinite(x),
    domainError: () => 'x must be a finite real number.'
  },
  x3: {
    id: 'x3',
    label: 'f(x) = x³',
    shortName: 'x³',
    derivativeLabel: "f'(x) = 3x²",
    defaultA: 1,
    defaultH: 0.8,
    domainText: 'All real numbers (−∞, ∞)',
    defaultViewport: { xMin: -3, xMax: 3, yMin: -6, yMax: 8 },
    eval: (x) => x * x * x,
    deriv: (x) => 3 * x * x,
    isDomainValid: (x) => Number.isFinite(x),
    isDerivValid: (x) => Number.isFinite(x),
    domainError: () => 'x must be a finite real number.'
  },
  sin: {
    id: 'sin',
    label: 'f(x) = sin(x)',
    shortName: 'sin(x)',
    derivativeLabel: "f'(x) = cos(x)",
    defaultA: 0.5,
    defaultH: 1,
    domainText: 'All real numbers (−∞, ∞), x in radians',
    defaultViewport: { xMin: -6.5, xMax: 6.5, yMin: -2.5, yMax: 2.5 },
    eval: (x) => Math.sin(x),
    deriv: (x) => Math.cos(x),
    isDomainValid: (x) => Number.isFinite(x),
    isDerivValid: (x) => Number.isFinite(x),
    domainError: () => 'x must be a finite real number.'
  },
  cos: {
    id: 'cos',
    label: 'f(x) = cos(x)',
    shortName: 'cos(x)',
    derivativeLabel: "f'(x) = −sin(x)",
    defaultA: 1,
    defaultH: 1,
    domainText: 'All real numbers (−∞, ∞), x in radians',
    defaultViewport: { xMin: -6.5, xMax: 6.5, yMin: -2.5, yMax: 2.5 },
    eval: (x) => Math.cos(x),
    deriv: (x) => -Math.sin(x),
    isDomainValid: (x) => Number.isFinite(x),
    isDerivValid: (x) => Number.isFinite(x),
    domainError: () => 'x must be a finite real number.'
  },
  exp: {
    id: 'exp',
    label: 'f(x) = eˣ',
    shortName: 'eˣ',
    derivativeLabel: "f'(x) = eˣ",
    defaultA: 0,
    defaultH: 1,
    domainText: 'All real numbers (−∞, ∞)',
    defaultViewport: { xMin: -3, xMax: 3, yMin: -1, yMax: 9 },
    eval: (x) => Math.exp(x),
    deriv: (x) => Math.exp(x),
    isDomainValid: (x) => Number.isFinite(x) && x <= 700,
    isDerivValid: (x) => Number.isFinite(x) && x <= 700,
    domainError: () => 'x is out of range for floating-point evaluation.'
  },
  ln: {
    id: 'ln',
    label: 'f(x) = ln(x)',
    shortName: 'ln(x)',
    derivativeLabel: "f'(x) = 1 / x",
    defaultA: 1,
    defaultH: 1,
    domainText: 'x > 0',
    defaultViewport: { xMin: -1, xMax: 6, yMin: -3, yMax: 3 },
    eval: (x) => Math.log(x),
    deriv: (x) => 1 / x,
    isDomainValid: (x) => Number.isFinite(x) && x > 0,
    isDerivValid: (x) => Number.isFinite(x) && x > 0,
    domainError: (label) => `${label} must be strictly greater than 0 for ln(x).`
  },
  sqrt: {
    id: 'sqrt',
    label: 'f(x) = √x',
    shortName: '√x',
    derivativeLabel: "f'(x) = 1 / (2√x), x > 0",
    defaultA: 1,
    defaultH: 1,
    domainText: 'x ≥ 0 for f(x); x > 0 for f\'(x)',
    defaultViewport: { xMin: -1, xMax: 8, yMin: -1, yMax: 4 },
    eval: (x) => Math.sqrt(x),
    deriv: (x) => 1 / (2 * Math.sqrt(x)),
    isDomainValid: (x) => Number.isFinite(x) && x >= 0,
    isDerivValid: (x) => Number.isFinite(x) && x > 0,
    domainError: (label, isDeriv = false) =>
      isDeriv
        ? `${label} must be strictly greater than 0 for the derivative 1/(2√x).`
        : `${label} must be ≥ 0 for √x.`
  },
  inv: {
    id: 'inv',
    label: 'f(x) = 1/x',
    shortName: '1/x',
    derivativeLabel: "f'(x) = −1 / x², x ≠ 0",
    defaultA: 1,
    defaultH: 1,
    domainText: 'x ≠ 0',
    defaultViewport: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
    eval: (x) => 1 / x,
    deriv: (x) => -1 / (x * x),
    isDomainValid: (x) => Number.isFinite(x) && Math.abs(x) > 1e-12,
    isDerivValid: (x) => Number.isFinite(x) && Math.abs(x) > 1e-12,
    domainError: (label) => `${label} cannot be 0 for 1/x.`
  }
};

export const TABLE_H_VALUES = [1, 0.5, 0.1, 0.01, -0.1, -0.5, -1];

/**
 * Format a number cleanly for display, avoiding "-0.0000".
 */
export function formatNum(val, decimals = 4) {
  if (val === null || val === undefined || !Number.isFinite(val)) {
    return 'Undefined';
  }
  const rounded = Number(val.toFixed(decimals));
  if (Object.is(rounded, -0) || Math.abs(rounded) < 1e-12) {
    return '0';
  }
  // Strip trailing zeros after decimal point if clean, or keep up to `decimals`
  return parseFloat(rounded.toFixed(decimals)).toString();
}

/**
 * Compute all mathematical quantities for (fnKey, a, h).
 */
export function computeState(fnKey, a, h) {
  const fn = FUNCTIONS[fnKey];
  if (!fn) {
    return { validA: false, error: 'Unknown function selected.' };
  }

  if (!Number.isFinite(a)) {
    return { validA: false, error: 'Point a must be a valid number.' };
  }

  if (!fn.isDomainValid(a)) {
    return { validA: false, error: fn.domainError('a', false) };
  }

  const fa = fn.eval(a);
  const validDerivA = fn.isDerivValid(a);
  const derivA = validDerivA ? fn.deriv(a) : null;
  const derivError = validDerivA ? null : fn.domainError('a', true);

  if (!Number.isFinite(h)) {
    return {
      validA: true,
      validB: false,
      fa,
      validDerivA,
      derivA,
      derivError,
      error: 'Step h must be a valid number.'
    };
  }

  const xB = a + h;
  const isHZero = Math.abs(h) < 1e-9;

  if (!fn.isDomainValid(xB)) {
    return {
      validA: true,
      validB: false,
      fa,
      validDerivA,
      derivA,
      derivError,
      xB,
      isHZero,
      error: fn.domainError('a + h', false)
    };
  }

  // Check if secant crosses asymptote for 1/x
  let crossesAsymptote = false;
  if (fnKey === 'inv' && ((a < 0 && xB > 0) || (a > 0 && xB < 0))) {
    crossesAsymptote = true;
  }

  const fbh = fn.eval(xB);
  const diffQuotient = isHZero ? null : (fbh - fa) / h;

  return {
    validA: true,
    validB: true,
    fa,
    xB,
    fbh,
    isHZero,
    diffQuotient,
    validDerivA,
    derivA,
    derivError,
    crossesAsymptote,
    error: crossesAsymptote
      ? 'Note: Point A and Point B lie on opposite sides of the vertical asymptote x = 0.'
      : null
  };
}

/**
 * Format point-slope and slope-intercept tangent line equations.
 */
export function formatTangentEquation(a, fa, derivA) {
  if (derivA === null || !Number.isFinite(derivA) || !Number.isFinite(fa)) {
    return { pointSlope: 'Undefined', slopeIntercept: 'Undefined' };
  }
  const m = derivA;
  const aStr = formatNum(a, 3);
  const faStr = formatNum(fa, 3);
  const mStr = formatNum(m, 4);

  const yPart = fa >= 0 ? `y − ${faStr}` : `y + ${formatNum(Math.abs(fa), 3)}`;
  const xPart = a >= 0 ? `(x − ${aStr})` : `(x + ${formatNum(Math.abs(a), 3)})`;
  const pointSlope = `${yPart} = ${mStr}${xPart}`;

  const b = fa - m * a;
  let slopeIntercept = '';
  if (Math.abs(m) < 1e-9) {
    slopeIntercept = `y = ${formatNum(b, 4)}`;
  } else {
    const mx = Math.abs(m - 1) < 1e-9 ? 'x' : Math.abs(m + 1) < 1e-9 ? '−x' : `${mStr}x`;
    if (Math.abs(b) < 1e-9) {
      slopeIntercept = `y = ${mx}`;
    } else if (b > 0) {
      slopeIntercept = `y = ${mx} + ${formatNum(b, 4)}`;
    } else {
      slopeIntercept = `y = ${mx} − ${formatNum(Math.abs(b), 4)}`;
    }
  }

  return { pointSlope, slopeIntercept };
}

/**
 * Compute dynamic difference quotient table rows for current (fnKey, a).
 */
export function computeTableRows(fnKey, a) {
  const fn = FUNCTIONS[fnKey];
  if (!fn || !fn.isDomainValid(a)) {
    return TABLE_H_VALUES.map((h) => ({ h, xB: null, dq: null, valid: false }));
  }
  const fa = fn.eval(a);
  return TABLE_H_VALUES.map((h) => {
    const xB = a + h;
    if (!fn.isDomainValid(xB)) {
      return { h, xB, dq: null, valid: false };
    }
    const dq = (fn.eval(xB) - fa) / h;
    return {
      h,
      xB,
      dq,
      valid: Number.isFinite(dq)
    };
  });
}
