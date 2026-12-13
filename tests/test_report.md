# Mathematical Verification & Test Report

**Project:** Secant-to-Tangent: An Interactive Web Explorer for the Derivative  
**Group:** Calculus Group 4 — Green International University  
**Verification Engine:** Python 1.14.0 (SymPy 1.14.0)  

## Summary

- Total Test Cases Executed: **18**
- Passed: **18**
- Failed: **0**

## Test Cases Results

| ID | Function | a | h | f(a) | f'(a) | Difference Quotient | Domain Status | Result |
|---|---|---|---|---|---|---|---|---|
| TC-01 | x2 | 2 | 1 | 4.000000 | 4.000000 | 5.000000 | Valid | **PASS** |
| TC-02 | x2 | 2 | 0.01 | 4.000000 | 4.000000 | 4.010000 | Valid | **PASS** |
| TC-03 | x2 | -1.5 | -0.1 | 2.250000 | -3.000000 | -3.100000 | Valid | **PASS** |
| TC-04 | x2 | 1 | 0 | 1.000000 | 2.000000 | Undefined (h=0); limit=f'(a) | Valid | **PASS** |
| TC-05 | x3 | 1 | 0.5 | 1.000000 | 3.000000 | 4.750000 | Valid | **PASS** |
| TC-06 | x3 | -2 | 0.001 | -8.000000 | 12.000000 | 11.994001 | Valid | **PASS** |
| TC-07 | sin | 0 | 0.1 | 0.000000 | 1.000000 | 0.998334 | Valid | **PASS** |
| TC-08 | sin | 1.0472 | -0.05 | 0.866025 | 0.500000 | 0.521438 | Valid | **PASS** |
| TC-09 | cos | 0 | 0.5 | 1.000000 | -0.000000 | -0.244835 | Valid | **PASS** |
| TC-10 | cos | 0.785398 | 0.01 | 0.707107 | -0.707107 | -0.710631 | Valid | **PASS** |
| TC-11 | exp | 0 | 0.1 | 1.000000 | 1.000000 | 1.051709 | Valid | **PASS** |
| TC-12 | exp | 1 | -0.01 | 2.718282 | 2.718282 | 2.704736 | Valid | **PASS** |
| TC-13 | ln | 1 | 0.5 | 0.000000 | 1.000000 | 0.810930 | Valid | **PASS** |
| TC-14 | ln | 0.5 | -0.6 | -0.693147 | 2.000000 | Undefined | Blocked a+h as expected | **PASS** |
| TC-15 | sqrt | 4 | 0.1 | 2.000000 | 0.250000 | 0.248457 | Valid | **PASS** |
| TC-16 | sqrt | 0 | 0.5 | 0.000000 | Undefined | 1.414214 | Valid | **PASS** |
| TC-17 | inv | 1 | 0.25 | 1.000000 | -1.000000 | -0.800000 | Valid | **PASS** |
| TC-18 | inv | 0 | 1 | Undefined (domain) | Undefined | Undefined | Blocked as expected | **PASS** |
