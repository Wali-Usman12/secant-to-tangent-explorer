"""
Generates the two required university DOCX deliverables using python-docx:
  1. docs/Project_Report.docx
  2. docs/Mathematical_Explanation.docx
"""

import csv
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH


CHARCOAL = RGBColor(0x30, 0x33, 0x2C)
OLIVE = RGBColor(0x55, 0x6B, 0x2F)


def style_doc(doc: Document):
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.font.color.rgb = CHARCOAL
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.15


def add_heading(doc: Document, text: str, level: int = 1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.name = "Calibri"
        run.font.color.rgb = OLIVE if level == 1 else CHARCOAL
    return h


def add_title_page(doc: Document, subtitle: str):
    p_uni = doc.add_paragraph()
    p_uni.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_uni = p_uni.add_run("Green International University\n")
    r_uni.bold = True
    r_uni.font.size = Pt(16)
    r_uni.font.color.rgb = OLIVE

    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(36)
    r_title = p_title.add_run("Secant-to-Tangent:\nAn Interactive Web Explorer for the Derivative\n")
    r_title.bold = True
    r_title.font.size = Pt(22)
    r_title.font.color.rgb = CHARCOAL

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_before = Pt(12)
    r_sub = p_sub.add_run(subtitle)
    r_sub.font.size = Pt(13)
    r_sub.font.color.rgb = OLIVE

    p_grp = doc.add_paragraph()
    p_grp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_grp.paragraph_format.space_before = Pt(36)
    r_grp = p_grp.add_run("Submitted by: Calculus Group 4\n\n")
    r_grp.bold = True
    r_grp.font.size = Pt(12)

    members = ["Khadija Sehar", "Wali Usman", "Areeba Ashraf", "Habibullah"]
    for m in members:
        p_m = doc.add_paragraph()
        p_m.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_m.paragraph_format.space_after = Pt(2)
        p_m.add_run(m)

    doc.add_page_break()


def build_project_report(docs_dir: str, csv_path: str):
    doc = Document()
    style_doc(doc)
    add_title_page(doc, "University Calculus Project Report")

    add_heading(doc, "1. Introduction", level=1)
    doc.add_paragraph(
        "The derivative is one of the foundational concepts of differential calculus. "
        "It connects geometry (the slope of a tangent line to a curve) with rates of change "
        "(instantaneous velocity, growth rate, and sensitivity). While textbooks introduce the "
        "derivative through static diagrams of secant lines approaching a tangent line, students "
        "often struggle to visualize how shrinking the step size h toward zero transforms the "
        "average rate of change into the instantaneous rate of change."
    )
    doc.add_paragraph(
        "This project presents Secant-to-Tangent: An Interactive Web Explorer for the Derivative, "
        "a browser-based educational tool built by Calculus Group 4 at Green International University. "
        "It runs directly in any modern desktop or mobile browser without requiring a backend server, "
        "database, or paid external services."
    )

    add_heading(doc, "2. Problem Statement", level=1)
    doc.add_paragraph(
        "Traditional static graphs cannot show continuous motion as h approaches zero, and many "
        "generic graphing calculators hide the difference quotient calculation behind black-box "
        "numerical approximations. In addition, an earlier prototype of this project suffered from "
        "broken graph rendering, non-responsive mobile layouts that failed on smartphones, and "
        "missing domain checks for functions such as ln(x), sqrt(x), and 1/x. A complete, "
        "mathematically accurate, and mobile-compatible web application was therefore needed."
    )

    add_heading(doc, "3. Objectives", level=1)
    objectives = [
        "Visually demonstrate how a secant line through A = (a, f(a)) and B = (a + h, f(a + h)) approaches the tangent line at A as h approaches 0.",
        "Support eight standard calculus functions (x^2, x^3, sin(x), cos(x), e^x, ln(x), sqrt(x), and 1/x) with exact analytical derivatives and radian-based trigonometry.",
        "Compute and display live values for f(a), f(a + h), h, the difference quotient, the analytical derivative f'(a), and the tangent line equation.",
        "Provide a dynamic difference quotient table for h in {1, 0.5, 0.1, 0.01, -0.1, -0.5, -1} to reinforce numerical convergence.",
        "Handle mathematical edge cases safely, including h = 0 (no division by zero), domain restrictions, and vertical asymptotes.",
        "Ensure full responsiveness across desktop, tablet, and smartphone viewports (320px to 1440px) with touch-friendly controls.",
    ]
    for obj in objectives:
        doc.add_paragraph(obj, style="List Bullet")

    add_heading(doc, "4. Mathematical Background", level=1)
    doc.add_paragraph(
        "Given a function f(x) and an anchor point x = a in its domain, a secant line connects "
        "A = (a, f(a)) and B = (a + h, f(a + h)) for h != 0. Its slope is the difference quotient:"
    )
    p_dq = doc.add_paragraph("m_sec = [f(a + h) - f(a)] / h")
    p_dq.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph(
        "The derivative f'(a) is defined as the limit of the difference quotient as h approaches 0:"
    )
    p_lim = doc.add_paragraph("f'(a) = lim_{h -> 0} [f(a + h) - f(a)] / h")
    p_lim.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph(
        "When this limit exists, f'(a) equals the slope of the tangent line at A, giving the "
        "point-slope tangent line equation y - f(a) = f'(a)(x - a)."
    )

    add_heading(doc, "5. Methodology", level=1)
    doc.add_paragraph(
        "The project was developed using a modular client-side architecture with HTML5, CSS3, "
        "and ES6 JavaScript modules. Mathematical evaluation and domain validation are isolated "
        "in js/math-engine.js, custom high-DPI HTML5 Canvas plotting is implemented in js/graph.js, "
        "and user interaction, animation, and DOM updates are managed in js/app.js. "
        "All mathematical formulas were independently verified against SymPy 1.14.0 in Python."
    )

    add_heading(doc, "6. System Design", level=1)
    doc.add_paragraph(
        "The application follows a clean two-column layout on desktop (interactive graph on the left, "
        "controls and live calculations on the right) that stacks vertically on mobile screens under 960px. "
        "The visual palette uses White (#FFFFFF) for primary surfaces, Olive Green (#556B2F) for active "
        "controls and tangent lines, Warm Beige (#C9B99A) for borders and supporting backgrounds, and "
        "Charcoal Black (#30332C) for typography and function curves, paired with Terracotta (#B85028) "
        "so the secant line remains visually distinct from the tangent line."
    )

    add_heading(doc, "7. Implementation", level=1)
    doc.add_paragraph(
        "Key implementation details include: (1) ResizeObserver-driven high-DPI canvas scaling so "
        "graphs remain sharp on Retina and mobile screens; (2) discontinuity detection in the curve "
        "plotter so 1/x never draws a false vertical line across x = 0; (3) exponential decay animation "
        "in Play mode so students can watch h shrink smoothly toward 0 and stop cleanly at h = 0; and "
        "(4) pointer events with touch-action: none on the canvas for smooth panning and zooming."
    )

    add_heading(doc, "8. Testing and Results", level=1)
    doc.add_paragraph(
        "Eighteen mathematical test cases were executed using Python and SymPy (scripts/verify_math.py), "
        "covering all eight functions, positive and negative h values, small h values near 0, the h = 0 "
        "boundary, and domain restrictions for ln(x), sqrt(x), and 1/x. All 18 test cases passed. "
        "Browser testing was also performed across desktop (1440x900) and mobile (320x640, 375x812) "
        "viewports to verify zero horizontal overflow, working navigation, and interactive controls."
    )

    if os.path.exists(csv_path):
        with open(csv_path, newline="", encoding="utf-8") as f:
            reader = list(csv.DictReader(f))
        if reader:
            table = doc.add_table(rows=1, cols=6)
            table.style = "Table Grid"
            hdr = table.rows[0].cells
            hdr[0].text = "ID"
            hdr[1].text = "Function"
            hdr[2].text = "a"
            hdr[3].text = "h"
            hdr[4].text = "f'(a)"
            hdr[5].text = "Result"
            for r in reader:
                row_cells = table.add_row().cells
                row_cells[0].text = r["test_id"]
                row_cells[1].text = r["function"]
                row_cells[2].text = r["a"]
                row_cells[3].text = r["h"]
                row_cells[4].text = r["analytical_deriv"]
                row_cells[5].text = r["result"]

    add_heading(doc, "9. Conclusion", level=1)
    doc.add_paragraph(
        "Secant-to-Tangent: An Interactive Web Explorer for the Derivative achieves all academic "
        "and technical goals set by Calculus Group 4. By combining exact analytical derivatives, "
        "independent difference quotient calculations, a custom discontinuity-safe graph engine, "
        "and a responsive mobile-first interface, the application provides a reliable tool for "
        "learning the geometric and algebraic meaning of the derivative."
    )

    add_heading(doc, "10. References", level=1)
    refs = [
        "Stewart, J. (2020). Calculus: Early Transcendentals (9th ed.). Cengage Learning.",
        "Anton, H., Bivens, I., & Davis, S. (2016). Calculus: Early Transcendentals (11th ed.). Wiley.",
        "SymPy Development Team (2025). SymPy: Python library for symbolic mathematics. https://www.sympy.org/",
        "MDN Web Docs. HTML5 Canvas API and Pointer Events Specification. https://developer.mozilla.org/",
    ]
    for ref in refs:
        doc.add_paragraph(ref, style="List Bullet")

    out_path = os.path.join(docs_dir, "Project_Report.docx")
    doc.save(out_path)
    print(f"Saved {out_path}")


def build_math_explanation(docs_dir: str):
    doc = Document()
    style_doc(doc)
    add_title_page(doc, "Mathematical Explanation & Derivations")

    add_heading(doc, "1. Secant Lines and Average Rate of Change", level=1)
    doc.add_paragraph(
        "Suppose y = f(x) is a function defined on an interval containing x = a and x = a + h, "
        "where h != 0. The secant line passes through A = (a, f(a)) and B = (a + h, f(a + h)). "
        "Its slope is given by the difference quotient:"
    )
    p = doc.add_paragraph("m_sec = [f(a + h) - f(a)] / h")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER

    add_heading(doc, "2. From Secant to Tangent: The Limit Definition", level=1)
    doc.add_paragraph(
        "As h approaches 0 (from both positive and negative sides), point B moves along the curve "
        "toward point A. We cannot substitute h = 0 directly because 0/0 is indeterminate. Instead, "
        "the derivative f'(a) is defined as the limit:"
    )
    p2 = doc.add_paragraph("f'(a) = lim_{h -> 0} [f(a + h) - f(a)] / h")
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph(
        "Geometrically, f'(a) is the slope of the tangent line at A = (a, f(a)), and the tangent "
        "line equation is y - f(a) = f'(a)(x - a)."
    )

    add_heading(doc, "3. Analytical Derivatives of Supported Functions", level=1)
    derivs = [
        ("f(x) = x^2", "f'(x) = 2x", "All real numbers (-inf, inf)"),
        ("f(x) = x^3", "f'(x) = 3x^2", "All real numbers (-inf, inf)"),
        ("f(x) = sin(x)", "f'(x) = cos(x)", "All real numbers (x in radians)"),
        ("f(x) = cos(x)", "f'(x) = -sin(x)", "All real numbers (x in radians)"),
        ("f(x) = e^x", "f'(x) = e^x", "All real numbers (-inf, inf)"),
        ("f(x) = ln(x)", "f'(x) = 1/x", "x > 0"),
        ("f(x) = sqrt(x)", "f'(x) = 1/(2*sqrt(x))", "f(x): x >= 0; f'(x): x > 0"),
        ("f(x) = 1/x", "f'(x) = -1/x^2", "x != 0"),
    ]
    t = doc.add_table(rows=1, cols=3)
    t.style = "Table Grid"
    t.rows[0].cells[0].text = "Function"
    t.rows[0].cells[1].text = "Analytical Derivative"
    t.rows[0].cells[2].text = "Domain"
    for fn, dfn, dom in derivs:
        row = t.add_row().cells
        row[0].text = fn
        row[1].text = dfn
        row[2].text = dom

    add_heading(doc, "4. Complete Worked Example: f(x) = x^2 at a = 2", level=1)
    steps = [
        "Evaluate f(2) = 2^2 = 4, giving anchor point A = (2, 4).",
        "Evaluate f(2 + h) = (2 + h)^2 = 4 + 4h + h^2.",
        "Form the difference quotient: [(2 + h)^2 - 4] / h = (4 + 4h + h^2 - 4) / h = (4h + h^2) / h.",
        "For h != 0, cancel h to obtain 4 + h.",
        "Take the limit as h -> 0: f'(2) = lim_{h -> 0} (4 + h) = 4.",
        "Write the tangent line equation: y - 4 = 4(x - 2), which simplifies to y = 4x - 4.",
    ]
    for s in steps:
        doc.add_paragraph(s, style="List Number")

    add_heading(doc, "5. Domain Restrictions and Edge Cases", level=1)
    doc.add_paragraph(
        "To maintain mathematical rigor, the explorer enforces domain rules at both a and a + h. "
        "For ln(x), both a and a + h must be strictly positive. For sqrt(x), a >= 0 is required "
        "for f(a), while a > 0 is required for f'(a) because the tangent at x = 0 is vertical. "
        "For 1/x, x = 0 is excluded and the graph splits into two branches so no line is drawn "
        "across the vertical asymptote."
    )

    out_path = os.path.join(docs_dir, "Mathematical_Explanation.docx")
    doc.save(out_path)
    print(f"Saved {out_path}")


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    docs_dir = os.path.join(root, "docs")
    os.makedirs(docs_dir, exist_ok=True)
    csv_path = os.path.join(root, "tests", "math_test_cases.csv")
    build_project_report(docs_dir, csv_path)
    build_math_explanation(docs_dir)


if __name__ == "__main__":
    main()
