from fractions import Fraction
import math
import re

from app.core.exceptions import AppError

ATOMIC_WEIGHTS: dict[str, float] = {
    "H": 1.008, "He": 4.0026, "Li": 6.94, "Be": 9.0122, "B": 10.81, "C": 12.011, "N": 14.007, "O": 15.999,
    "F": 18.998, "Ne": 20.18, "Na": 22.99, "Mg": 24.305, "Al": 26.982, "Si": 28.085, "P": 30.974, "S": 32.06,
    "Cl": 35.45, "Ar": 39.948, "K": 39.098, "Ca": 40.078, "Sc": 44.956, "Ti": 47.867, "V": 50.942, "Cr": 51.996,
    "Mn": 54.938, "Fe": 55.845, "Co": 58.933, "Ni": 58.693, "Cu": 63.546, "Zn": 65.38, "Ga": 69.723, "Ge": 72.63,
    "As": 74.922, "Se": 78.971, "Br": 79.904, "Kr": 83.798, "Rb": 85.468, "Sr": 87.62, "Y": 88.906, "Zr": 91.224,
    "Nb": 92.906, "Mo": 95.95, "Ag": 107.87, "Cd": 112.41, "Sn": 118.71, "Sb": 121.76, "I": 126.90, "Xe": 131.29,
    "Cs": 132.91, "Ba": 137.33, "W": 183.84, "Pt": 195.08, "Au": 196.97, "Hg": 200.59, "Pb": 207.2, "Bi": 208.98,
    "U": 238.03,
}

_TOKEN_RE = re.compile(r"([A-Z][a-z]?|\(|\)|\[|\]|\d+)")


def parse_formula(raw: str) -> dict[str, int]:
    formula = raw.strip().replace(" ", "")
    if not formula:
        raise AppError("Kimyoviy formula bo‘sh bo‘lishi mumkin emas", status_code=422)

    parts = re.split(r"[*·•.]", formula)
    total: dict[str, int] = {}
    for idx, part in enumerate(parts):
        if not part:
            raise AppError(f"Noto‘g‘ri formula: {raw}", status_code=422)
        coeff = 1
        if idx > 0:
            m = re.match(r"^(\d+)(.+)$", part)
            if m:
                coeff = int(m.group(1))
                part = m.group(2)
        sub = _parse_subformula(part)
        for el, cnt in sub.items():
            total[el] = total.get(el, 0) + cnt * coeff
    return total


def _parse_subformula(s: str) -> dict[str, int]:
    s = s.replace("[", "(").replace("]", ")")
    tokens = _TOKEN_RE.findall(s)
    if "".join(tokens) != s:
        raise AppError(f"Noto‘g‘ri belgilar aniqlandi: {s}", status_code=422)

    stack: list[dict[str, int]] = [{}]
    i = 0
    while i < len(tokens):
        tok = tokens[i]
        if tok == "(":
            stack.append({})
            i += 1
        elif tok == ")":
            if len(stack) == 1:
                raise AppError("Qavslar noto‘g‘ri yopilgan", status_code=422)
            group = stack.pop()
            mult = 1
            if i + 1 < len(tokens) and tokens[i + 1].isdigit():
                mult = int(tokens[i + 1])
                i += 2
            else:
                i += 1
            for el, cnt in group.items():
                stack[-1][el] = stack[-1].get(el, 0) + cnt * mult
        elif tok[0].isupper():
            if tok not in ATOMIC_WEIGHTS:
                raise AppError(f"Noma'lum kimyoviy element: {tok}", status_code=422)
            mult = 1
            if i + 1 < len(tokens) and tokens[i + 1].isdigit():
                mult = int(tokens[i + 1])
                i += 2
            else:
                i += 1
            stack[-1][tok] = stack[-1].get(tok, 0) + mult
        else:
            raise AppError(f"Kutilmagan token: {tok}", status_code=422)

    if len(stack) != 1:
        raise AppError("Yopilmagan qavs mavjud", status_code=422)
    return stack[0]


def calc_molar_mass(formula: str) -> dict:
    counts = parse_formula(formula)
    total = 0.0
    breakdown = []
    steps = []
    for el, cnt in counts.items():
        w = ATOMIC_WEIGHTS[el]
        sub = w * cnt
        total += sub
        breakdown.append({"element": el, "count": cnt, "atomic_mass": w, "subtotal": round(sub, 4)})
        steps.append(f"{el}: {cnt} × {w} = {sub:.3f} g/mol")
    for row in breakdown:
        row["percent"] = round((row["subtotal"] / total) * 100, 2) if total > 0 else 0.0
    return {
        "formula": formula,
        "inputs": {"formula": formula},
        "steps": steps,
        "result": round(total, 3),
        "unit": "g/mol",
        "breakdown": breakdown,
    }


def calc_moles(mass_g: float, formula: str) -> dict:
    if mass_g <= 0:
        raise AppError("Massa musbat bo‘lishi kerak", status_code=422)
    mr_data = calc_molar_mass(formula)
    mr = mr_data["result"]
    n = mass_g / mr
    return {
        "formula": "n = m / Mr",
        "inputs": {"mass_g": mass_g, "formula": formula, "molar_mass": mr},
        "steps": [f"Mr({formula}) = {mr} g/mol", f"n = {mass_g} / {mr} = {n:.4f} mol"],
        "result": round(n, 4),
        "unit": "mol",
    }


def calc_concentration(moles: float, volume_l: float) -> dict:
    if moles < 0 or volume_l <= 0:
        raise AppError("Hajm musbat bo‘lishi kerak", status_code=422)
    c = moles / volume_l
    return {
        "formula": "C = n / V",
        "inputs": {"moles": moles, "volume_l": volume_l},
        "steps": [f"C = {moles} mol / {volume_l} L = {c:.4f} mol/L"],
        "result": round(c, 4),
        "unit": "mol/L (M)",
    }


def calc_dilution(c1: float, v1: float, c2: float | None = None, v2: float | None = None) -> dict:
    if c2 is not None and c2 > 0:
        res = (c1 * v1) / c2
        return {
            "formula": "C₁·V₁ = C₂·V₂ → V₂ = (C₁·V₁) / C₂",
            "inputs": {"c1": c1, "v1": v1, "c2": c2},
            "steps": [f"V₂ = ({c1} × {v1}) / {c2} = {res:.4f}"],
            "result": round(res, 4),
            "unit": "L (yoki mL)",
        }
    if v2 is not None and v2 > 0:
        res = (c1 * v1) / v2
        return {
            "formula": "C₁·V₁ = C₂·V₂ → C₂ = (C₁·V₁) / V₂",
            "inputs": {"c1": c1, "v1": v1, "v2": v2},
            "steps": [f"C₂ = ({c1} × {v1}) / {v2} = {res:.4f}"],
            "result": round(res, 4),
            "unit": "mol/L (M)",
        }
    raise AppError("c2 yoki v2 dan birini kiriting", status_code=422)


def calc_gas_law(p_kpa: float | None, v_l: float | None, n_mol: float | None, t_k: float | None) -> dict:
    R = 8.314
    missing = [k for k, v in [("P", p_kpa), ("V", v_l), ("n", n_mol), ("T", t_k)] if v is None]
    if len(missing) != 1:
        raise AppError("P, V, n, T dan aniq 3 tasini kiriting, 1 tasini null qoldiring", status_code=422)
    target = missing[0]
    if target == "V":
        res = (n_mol * R * t_k) / p_kpa  # type: ignore[operator]
        return {"formula": "V = nRT / P", "inputs": {"P": p_kpa, "n": n_mol, "T": t_k}, "steps": [f"V = ({n_mol}×8.314×{t_k})/{p_kpa}"], "result": round(res, 4), "unit": "L"}
    if target == "P":
        res = (n_mol * R * t_k) / v_l  # type: ignore[operator]
        return {"formula": "P = nRT / V", "inputs": {"V": v_l, "n": n_mol, "T": t_k}, "steps": [f"P = ({n_mol}×8.314×{t_k})/{v_l}"], "result": round(res, 4), "unit": "kPa"}
    if target == "n":
        res = (p_kpa * v_l) / (R * t_k)  # type: ignore[operator]
        return {"formula": "n = PV / RT", "inputs": {"P": p_kpa, "V": v_l, "T": t_k}, "steps": [f"n = ({p_kpa}×{v_l})/(8.314×{t_k})"], "result": round(res, 4), "unit": "mol"}
    res = (p_kpa * v_l) / (n_mol * R)  # type: ignore[operator]
    return {"formula": "T = PV / nR", "inputs": {"P": p_kpa, "V": v_l, "n": n_mol}, "steps": [f"T = ({p_kpa}×{v_l})/({n_mol}×8.314)"], "result": round(res, 2), "unit": "K"}


def calc_ph(h_concentration: float) -> dict:
    if h_concentration <= 0:
        raise AppError("[H⁺] konsentratsiyasi musbat bo‘lishi kerak", status_code=422)
    ph = -math.log10(h_concentration)
    poh = 14.0 - ph
    return {
        "formula": "pH = -log₁₀[H⁺], pOH = 14 - pH",
        "inputs": {"h_concentration": h_concentration},
        "steps": [f"pH = -log₁₀({h_concentration}) = {ph:.2f}", f"pOH = 14 - {ph:.2f} = {poh:.2f}"],
        "result": round(ph, 2),
        "poh": round(poh, 2),
        "unit": "pH",
    }


def calc_limiting_reagent(
    formula_a: str, mass_a: float, coeff_a: int,
    formula_b: str, mass_b: float, coeff_b: int,
    product_formula: str, product_coeff: int,
) -> dict:
    mr_a = calc_molar_mass(formula_a)["result"]
    mr_b = calc_molar_mass(formula_b)["result"]
    mr_p = calc_molar_mass(product_formula)["result"]
    n_a = mass_a / mr_a
    n_b = mass_b / mr_b
    ratio_a = n_a / coeff_a
    ratio_b = n_b / coeff_b
    limiting = formula_a if ratio_a <= ratio_b else formula_b
    base = min(ratio_a, ratio_b)
    n_prod = base * product_coeff
    mass_prod = n_prod * mr_p
    return {
        "formula": f"{coeff_a}{formula_a} + {coeff_b}{formula_b} → {product_coeff}{product_formula}",
        "inputs": {"mass_a": mass_a, "mass_b": mass_b},
        "steps": [
            f"n({formula_a}) = {mass_a}/{mr_a} = {n_a:.4f} mol (nisbat: {ratio_a:.4f})",
            f"n({formula_b}) = {mass_b}/{mr_b} = {n_b:.4f} mol (nisbat: {ratio_b:.4f})",
            f"Cheklovchi reagent: {limiting}",
            f"m({product_formula}) = {n_prod:.4f} × {mr_p} = {mass_prod:.2f} g",
        ],
        "limiting_reagent": limiting,
        "result": round(mass_prod, 2),
        "unit": "g",
    }


def calc_percentage_yield(actual_mass: float, theoretical_mass: float) -> dict:
    if theoretical_mass <= 0 or actual_mass < 0:
        raise AppError("Nazariy massa musbat bo‘lishi kerak", status_code=422)
    pct = (actual_mass / theoretical_mass) * 100.0
    return {
        "formula": "η = (m_amaliy / m_nazariy) × 100%",
        "inputs": {"actual_mass": actual_mass, "theoretical_mass": theoretical_mass},
        "steps": [f"η = ({actual_mass} / {theoretical_mass}) × 100% = {pct:.2f}%"],
        "result": round(pct, 2),
        "unit": "%",
    }


def balance_equation(raw_equation: str) -> dict:
    parts = re.split(r"->|→|=", raw_equation)
    if len(parts) != 2:
        raise AppError("Tenglamada '->' yoki '=' belgisi bo‘lishi shart (masalan: Fe + O2 -> Fe2O3)", status_code=422)

    lhs = [s.strip() for s in parts[0].split("+") if s.strip()]
    rhs = [s.strip() for s in parts[1].split("+") if s.strip()]
    if not lhs or not rhs:
        raise AppError("Reaktivlar va mahsulotlar to‘liq kiritilishi kerak", status_code=422)

    species = lhs + rhs
    parsed = [parse_formula(sp) for sp in species]
    elements = sorted({el for p in parsed for el in p})
    ncols = len(species)
    matrix: list[list[Fraction]] = []
    for el in elements:
        row = []
        for idx, p in enumerate(parsed):
            val = p.get(el, 0)
            row.append(Fraction(val if idx < len(lhs) else -val))
        matrix.append(row)

    # Gauss-Jordan RREF
    r = 0
    pivots: list[int] = []
    for c in range(ncols):
        pivot_row = next((i for i in range(r, len(matrix)) if matrix[i][c] != 0), None)
        if pivot_row is None:
            continue
        matrix[r], matrix[pivot_row] = matrix[pivot_row], matrix[r]
        pv = matrix[r][c]
        matrix[r] = [v / pv for v in matrix[r]]
        for i in range(len(matrix)):
            if i != r and matrix[i][c] != 0:
                factor = matrix[i][c]
                matrix[i] = [matrix[i][j] - factor * matrix[r][j] for j in range(ncols)]
        pivots.append(c)
        r += 1

    free_cols = [c for c in range(ncols) if c not in pivots]
    if len(free_cols) != 1:
        raise AppError("Tenglamani yagona koeffitsiyentlar bilan balanslab bo‘lmadi", status_code=422)

    free = free_cols[0]
    sol = [Fraction(0)] * ncols
    sol[free] = Fraction(1)
    for idx, pcol in enumerate(pivots):
        sol[pcol] = -matrix[idx][free]

    lcm_den = 1
    for f in sol:
        lcm_den = math.lcm(lcm_den, f.denominator)
    ints = [int(f * lcm_den) for f in sol]
    if any(x <= 0 for x in ints):
        raise AppError("Tenglama kimyoviy jihatdan balanslanmaydi", status_code=422)

    g = 0
    for x in ints:
        g = math.gcd(g, x)
    ints = [x // g for x in ints]

    lhs_str = " + ".join(f"{'' if ints[i] == 1 else ints[i]}{lhs[i]}" for i in range(len(lhs)))
    rhs_str = " + ".join(f"{'' if ints[len(lhs) + i] == 1 else ints[len(lhs) + i]}{rhs[i]}" for i in range(len(rhs)))
    balanced = f"{lhs_str} → {rhs_str}"
    return {
        "formula": raw_equation,
        "inputs": {"equation": raw_equation},
        "steps": [f"Elementlar: {', '.join(elements)}", f"Koeffitsiyentlar: {ints}"],
        "coefficients": ints,
        "result": balanced,
        "unit": "balanced_equation",
    }
