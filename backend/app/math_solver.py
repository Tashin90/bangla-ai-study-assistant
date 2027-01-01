"""Step-by-step math solver for school-level problems (Bangla steps).

Supports linear/quadratic equations, percentage, ratio, average, interest,
basic geometry and trigonometry values. Input may be English, Bangla script
or Banglish, with Bangla or Latin digits.
"""

from __future__ import annotations

import math
import re
from typing import Any

_BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
_NUM = r"-?\d+(?:\.\d+)?"


class MathSolveError(ValueError):
    """Raised when a problem cannot be parsed/solved."""


def normalize(text: str) -> str:
    text = text.translate(_BN_DIGITS)
    text = text.replace("²", "^2").replace("×", "*").replace("÷", "/")
    text = text.replace("−", "-").replace("–", "-").replace(",", " ")
    return text.strip().lower()


def fmt(value: float) -> str:
    if abs(value - round(value)) < 1e-9:
        return str(int(round(value)))
    return f"{value:.4f}".rstrip("0").rstrip(".")


def _numbers(text: str) -> list[float]:
    return [float(n) for n in re.findall(_NUM, text)]


def _result(
    kind: str, problem: str, steps: list[str], answer: str, explanation: str
) -> dict[str, Any]:
    return {
        "type": kind,
        "problem": problem,
        "steps": steps,
        "answer": answer,
        "explanation_bn": explanation,
    }


# ---------------------------------------------------------------- linear
def _parse_linear_side(side: str) -> tuple[float, float]:
    """Return (coefficient of x, constant) for one side of an equation."""
    side = side.replace(" ", "")
    if not side:
        raise MathSolveError("সমীকরণের এক পাশ খালি।")
    side = re.sub(r"(?<=\d)x", "*x", side)
    coef = 0.0
    const = 0.0
    for term in re.findall(r"[+-]?[^+-]+", side):
        if "x" in term:
            raw = term.replace("*x", "").replace("x", "")
            if raw in ("", "+"):
                coef += 1.0
            elif raw == "-":
                coef -= 1.0
            elif "/" in raw:
                num, den = raw.split("/", 1)
                coef += float(num) / float(den)
            else:
                coef += float(raw)
        elif "/" in term:
            num, den = term.split("/", 1)
            const += float(num) / float(den)
        else:
            const += float(term)
    return coef, const


def solve_linear(problem: str, text: str) -> dict[str, Any]:
    if "=" not in text:
        raise MathSolveError("সরল সমীকরণে '=' থাকতে হবে, যেমন: 2x+5=15")
    left, right = text.split("=", 1)
    a1, b1 = _parse_linear_side(left)
    a2, b2 = _parse_linear_side(right)
    a, b = a1 - a2, b2 - b1
    if abs(a) < 1e-12:
        raise MathSolveError("x-এর সহগ শূন্য — এটি সরল সমীকরণ নয়।")
    x = b / a
    steps = [
        "ধাপ ১: x-যুক্ত পদ একপাশে আর ধ্রুবক অন্যপাশে নিই (পাশ বদলালে চিহ্ন বদলায়)।",
        f"ধাপ ২: {fmt(a)}x = {fmt(b)}",
        f"ধাপ ৩: দুই পাশকে {fmt(a)} দিয়ে ভাগ করি: x = {fmt(b)} ÷ {fmt(a)} = {fmt(x)}",
        f"যাচাই: মূল সমীকরণে x = {fmt(x)} বসালে দুই পাশ সমান হয়।",
    ]
    return _result(
        "linear", problem, steps, f"x = {fmt(x)}",
        "সরল সমীকরণে লক্ষ্য x-কে একপাশে আলাদা করা; যা একপাশে করবে, অন্যপাশেও তাই করতে হবে।",
    )


# ---------------------------------------------------------------- quadratic
def solve_quadratic(problem: str, text: str) -> dict[str, Any]:
    expr = text.split("=")[0].replace(" ", "")
    match = re.fullmatch(
        r"([+-]?\d*(?:\.\d+)?)x\^2([+-]\d+(?:\.\d+)?x)?([+-]\d+(?:\.\d+)?)?", expr
    )
    if not match:
        raise MathSolveError("দ্বিঘাত সমীকরণের রূপ হবে ax^2+bx+c=0, যেমন: x^2-5x+6=0")
    a_raw, b_raw, c_raw = match.groups()
    a = 1.0 if a_raw in ("", "+") else -1.0 if a_raw == "-" else float(a_raw)
    b = float(b_raw[:-1]) if b_raw else 0.0
    c = float(c_raw) if c_raw else 0.0
    if a == 0:
        raise MathSolveError("a = 0 হলে এটি দ্বিঘাত সমীকরণ নয়।")
    disc = b * b - 4 * a * c
    steps = [
        f"ধাপ ১: a = {fmt(a)}, b = {fmt(b)}, c = {fmt(c)} ধরি।",
        f"ধাপ ২: নিশ্চায়ক D = b² − 4ac = ({fmt(b)})² − 4×{fmt(a)}×{fmt(c)} = {fmt(disc)}",
    ]
    if disc < 0:
        steps.append("ধাপ ৩: D < 0, তাই কোনো বাস্তব মূল নেই।")
        return _result(
            "quadratic", problem, steps, "বাস্তব মূল নেই",
            "নিশ্চায়ক ঋণাত্মক হলে দ্বিঘাত সমীকরণের বাস্তব মূল থাকে না।",
        )
    root = math.sqrt(disc)
    x1 = (-b + root) / (2 * a)
    x2 = (-b - root) / (2 * a)
    steps.append(
        f"ধাপ ৩: দ্বিঘাত সূত্র x = [−b ± √D] / 2a = [{fmt(-b)} ± {fmt(root)}] / {fmt(2 * a)}"
    )
    if abs(x1 - x2) < 1e-12:
        steps.append(f"ধাপ ৪: D = 0, তাই সমান দুটি মূল: x = {fmt(x1)}")
        answer = f"x = {fmt(x1)} (সমান মূল)"
    else:
        steps.append(f"ধাপ ৪: x = {fmt(x1)} অথবা x = {fmt(x2)}")
        answer = f"x = {fmt(x1)} অথবা x = {fmt(x2)}"
    return _result(
        "quadratic", problem, steps, answer,
        "দ্বিঘাত সূত্র দিয়ে সব দ্বিঘাত সমীকরণ সমাধান করা যায়; নিশ্চায়ক মূলের প্রকৃতি বলে দেয়।",
    )


# ---------------------------------------------------------------- percentage
def solve_percentage(problem: str, text: str) -> dict[str, Any]:
    # "50 er moddhe 10 koto percent" / "10 is what percent of 50"
    nums = _numbers(text)
    if len(nums) < 2:
        raise MathSolveError("শতকরার অঙ্কে দুটি সংখ্যা লাগবে, যেমন: 500 er 20% koto")
    if "%" not in text and "percent" not in text and "শতকরা" not in text \
            and "shotkora" not in text:
        # e.g. "50 er moddhe 10 koto percent" still contains percent; else assume share
        pass
    if "%" in text:
        pct_match = re.search(rf"({_NUM})\s*%", text)
        if pct_match:
            pct = float(pct_match.group(1))
            others = [n for n in nums if n != pct] or nums
            base = others[0]
            value = base * pct / 100
            steps = [
                f"ধাপ ১: {fmt(base)}-এর {fmt(pct)}% মানে {fmt(base)} × {fmt(pct)}/100",
                f"ধাপ ২: = {fmt(base)} × {fmt(pct / 100)} = {fmt(value)}",
            ]
            return _result(
                "percentage", problem, steps, fmt(value),
                "শতকরা মানে প্রতি ১০০-তে কত; তাই সংখ্যাটিকে হার দিয়ে গুণ করে ১০০ দিয়ে ভাগ করতে হয়।",
            )
    # share -> percent: first number is whole in Bangla phrasing, else part/whole
    whole, part = nums[0], nums[1]
    if whole == 0:
        raise MathSolveError("সমগ্র শূন্য হতে পারে না।")
    pct = part / whole * 100
    steps = [
        f"ধাপ ১: শতকরা = (অংশ ÷ সমগ্র) × 100 = ({fmt(part)} ÷ {fmt(whole)}) × 100",
        f"ধাপ ২: = {fmt(pct)}%",
    ]
    return _result(
        "percentage", problem, steps, f"{fmt(pct)}%",
        "অংশকে সমগ্র দিয়ে ভাগ করে ১০০ দিয়ে গুণ করলেই শতকরা হার পাওয়া যায়।",
    )


# ---------------------------------------------------------------- ratio
def solve_ratio(problem: str, text: str) -> dict[str, Any]:
    match = re.search(rf"({_NUM})\s*:\s*({_NUM})", text)
    if not match:
        raise MathSolveError("অনুপাতের রূপ হবে a:b, যেমন: 3:5 অনুপাতে 80 ভাগ করো")
    a, b = float(match.group(1)), float(match.group(2))
    rest = _numbers(text[match.end():]) + _numbers(text[: match.start()])
    total = rest[0] if rest else None
    if total is not None and total > 0:
        per = total / (a + b)
        first, second = a * per, b * per
        steps = [
            f"ধাপ ১: মোট ভাগ = {fmt(a)} + {fmt(b)} = {fmt(a + b)}",
            f"ধাপ ২: প্রতি ভাগ = {fmt(total)} ÷ {fmt(a + b)} = {fmt(per)}",
            f"ধাপ ৩: প্রথম অংশ = {fmt(a)} × {fmt(per)} = {fmt(first)}, "
            f"দ্বিতীয় অংশ = {fmt(b)} × {fmt(per)} = {fmt(second)}",
        ]
        return _result(
            "ratio", problem, steps, f"{fmt(first)} ও {fmt(second)}",
            "অনুপাতে ভাগ করতে মোট পরিমাণকে ভাগের যোগফল দিয়ে ভাগ করে প্রতি ভাগ বের করতে হয়।",
        )
    divisor = math.gcd(int(a), int(b)) if a == int(a) and b == int(b) else 1
    steps = [
        f"ধাপ ১: {fmt(a)} ও {fmt(b)}-এর গসাগু = {divisor}",
        f"ধাপ ২: দুটোকেই {divisor} দিয়ে ভাগ করি: {fmt(a / divisor)} : {fmt(b / divisor)}",
    ]
    return _result(
        "ratio", problem, steps, f"{fmt(a / divisor)} : {fmt(b / divisor)}",
        "অনুপাত সরল করতে দুটি পদকেই তাদের গসাগু দিয়ে ভাগ করতে হয়।",
    )


# ---------------------------------------------------------------- average
def solve_average(problem: str, text: str) -> dict[str, Any]:
    nums = _numbers(text)
    if len(nums) < 2:
        raise MathSolveError("গড়ের জন্য অন্তত দুটি সংখ্যা দাও, যেমন: 10, 20, 30 er gor koto")
    total = sum(nums)
    avg = total / len(nums)
    joined = " + ".join(fmt(n) for n in nums)
    steps = [
        f"ধাপ ১: যোগফল = {joined} = {fmt(total)}",
        f"ধাপ ২: সংখ্যা মোট {len(nums)}টি",
        f"ধাপ ৩: গড় = {fmt(total)} ÷ {len(nums)} = {fmt(avg)}",
    ]
    return _result(
        "average", problem, steps, fmt(avg),
        "গড় মানে সব মানের যোগফলকে মানের সংখ্যা দিয়ে ভাগ করা।",
    )


# ---------------------------------------------------------------- interest
def solve_interest(problem: str, text: str) -> dict[str, Any]:
    nums = _numbers(text)
    pct_match = re.search(rf"({_NUM})\s*%", text)
    if len(nums) < 3 or not pct_match:
        raise MathSolveError(
            "মুনাফার অঙ্কে মূলধন, হার (%) ও সময় লাগবে, যেমন: 1000 taka 10% hare 2 bochor"
        )
    rate = float(pct_match.group(1))
    others = [n for n in nums if n != rate]
    principal, years = others[0], others[1]
    compound = any(w in text for w in ("compound", "চক্রবৃদ্ধি", "chokrobriddhi", "chakrabiddhi"))
    if compound:
        amount = principal * (1 + rate / 100) ** years
        interest = amount - principal
        steps = [
            f"ধাপ ১: চক্রবৃদ্ধি মূলধন A = P(1 + r/100)ⁿ = {fmt(principal)} × "
            f"(1 + {fmt(rate)}/100)^{fmt(years)}",
            f"ধাপ ২: A = {fmt(amount)} টাকা",
            f"ধাপ ৩: মুনাফা = {fmt(amount)} − {fmt(principal)} = {fmt(interest)} টাকা",
        ]
        answer = f"মুনাফা {fmt(interest)} টাকা, মোট {fmt(amount)} টাকা"
        explanation = "চক্রবৃদ্ধিতে প্রতি বছর মুনাফা মূলধনের সঙ্গে যোগ হয়ে পরের বছরের ভিত্তি বাড়ায়।"
    else:
        interest = principal * years * rate / 100
        steps = [
            f"ধাপ ১: সরল মুনাফা I = Pnr/100 = {fmt(principal)} × {fmt(years)} × "
            f"{fmt(rate)} / 100",
            f"ধাপ ২: I = {fmt(interest)} টাকা",
            f"ধাপ ৩: মোট ফেরত = {fmt(principal)} + {fmt(interest)} = "
            f"{fmt(principal + interest)} টাকা",
        ]
        answer = f"মুনাফা {fmt(interest)} টাকা, মোট {fmt(principal + interest)} টাকা"
        explanation = "সরল মুনাফা শুধু মূলধনের ওপর হিসাব হয়: I = Pnr/100।"
    return _result("interest", problem, steps, answer, explanation)


# ---------------------------------------------------------------- geometry
def solve_geometry(problem: str, text: str) -> dict[str, Any]:
    nums = _numbers(text)
    if not nums:
        raise MathSolveError("জ্যামিতির অঙ্কে মাপের সংখ্যা লাগবে, যেমন: radius 7 circle area")
    if any(w in text for w in ("circle", "বৃত্ত", "britto", "radius", "ব্যাসার্ধ", "byasardho")):
        radius = nums[0]
        if any(w in text for w in ("diameter", "ব্যাস", "byas")) and "radius" not in text \
                and "ব্যাসার্ধ" not in text:
            radius = nums[0] / 2
        area = math.pi * radius * radius
        circ = 2 * math.pi * radius
        steps = [
            f"ধাপ ১: ব্যাসার্ধ r = {fmt(radius)}",
            f"ধাপ ২: ক্ষেত্রফল = πr² = 3.1416 × {fmt(radius)}² ≈ {fmt(area)} বর্গএকক",
            f"ধাপ ৩: পরিধি = 2πr ≈ {fmt(circ)} একক",
        ]
        return _result(
            "geometry", problem, steps,
            f"ক্ষেত্রফল ≈ {fmt(area)} বর্গএকক, পরিধি ≈ {fmt(circ)} একক",
            "বৃত্তের ক্ষেত্রফল πr² ও পরিধি 2πr, যেখানে r ব্যাসার্ধ (ব্যাসের অর্ধেক)।",
        )
    if any(w in text for w in ("triangle", "ত্রিভুজ", "tribhuj")):
        if len(nums) < 2:
            raise MathSolveError("ত্রিভুজের ক্ষেত্রফলে ভূমি ও উচ্চতা দুটোই লাগবে।")
        base, height = nums[0], nums[1]
        area = 0.5 * base * height
        steps = [
            f"ধাপ ১: ভূমি = {fmt(base)}, উচ্চতা = {fmt(height)}",
            f"ধাপ ২: ক্ষেত্রফল = ½ × ভূমি × উচ্চতা = ½ × {fmt(base)} × {fmt(height)}",
            f"ধাপ ৩: = {fmt(area)} বর্গএকক",
        ]
        return _result(
            "geometry", problem, steps, f"{fmt(area)} বর্গএকক",
            "ত্রিভুজের ক্ষেত্রফল ভূমি ও লম্ব উচ্চতার গুণফলের অর্ধেক।",
        )
    if any(w in text for w in ("rectangle", "আয়ত", "ayoto", "length", "দৈর্ঘ্য")):
        if len(nums) < 2:
            raise MathSolveError("আয়তের ক্ষেত্রফলে দৈর্ঘ্য ও প্রস্থ দুটোই লাগবে।")
        length, width = nums[0], nums[1]
        steps = [
            f"ধাপ ১: দৈর্ঘ্য = {fmt(length)}, প্রস্থ = {fmt(width)}",
            f"ধাপ ২: ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ = {fmt(length * width)} বর্গএকক",
            f"ধাপ ৩: পরিসীমা = 2 × ({fmt(length)} + {fmt(width)}) = "
            f"{fmt(2 * (length + width))} একক",
        ]
        return _result(
            "geometry", problem, steps,
            f"ক্ষেত্রফল {fmt(length * width)} বর্গএকক, "
            f"পরিসীমা {fmt(2 * (length + width))} একক",
            "আয়তের ক্ষেত্রফল দৈর্ঘ্য × প্রস্থ, পরিসীমা 2(দৈর্ঘ্য + প্রস্থ)।",
        )
    if any(w in text for w in ("square", "বর্গ", "borgo")):
        side = nums[0]
        steps = [
            f"ধাপ ১: বাহু = {fmt(side)}",
            f"ধাপ ২: ক্ষেত্রফল = বাহু² = {fmt(side * side)} বর্গএকক",
            f"ধাপ ৩: পরিসীমা = 4 × {fmt(side)} = {fmt(4 * side)} একক",
        ]
        return _result(
            "geometry", problem, steps,
            f"ক্ষেত্রফল {fmt(side * side)} বর্গএকক, পরিসীমা {fmt(4 * side)} একক",
            "বর্গের সব বাহু সমান; ক্ষেত্রফল বাহুর বর্গ।",
        )
    raise MathSolveError(
        "কোন আকৃতি বোঝা যাচ্ছে না — circle/triangle/rectangle/square উল্লেখ করো।"
    )


# ---------------------------------------------------------------- trigonometry
_EXACT = {
    ("sin", 0): "0", ("sin", 30): "1/2", ("sin", 45): "1/√2",
    ("sin", 60): "√3/2", ("sin", 90): "1",
    ("cos", 0): "1", ("cos", 30): "√3/2", ("cos", 45): "1/√2",
    ("cos", 60): "1/2", ("cos", 90): "0",
    ("tan", 0): "0", ("tan", 30): "1/√3", ("tan", 45): "1", ("tan", 60): "√3",
}


def solve_trigonometry(problem: str, text: str) -> dict[str, Any]:
    match = re.search(r"(sin|cos|tan)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*°?", text)
    if not match:
        raise MathSolveError("ত্রিকোণমিতির রূপ হবে sin 30 / cos(60) / tan 45-এর মতো।")
    func, angle = match.group(1), float(match.group(2))
    if func == "tan" and abs((angle % 180) - 90) < 1e-9:
        return _result(
            "trigonometry", problem,
            ["ধাপ ১: tan 90° = sin90°/cos90°", "ধাপ ২: cos90° = 0, শূন্য দিয়ে ভাগ অসংজ্ঞায়িত।"],
            "অসংজ্ঞায়িত (undefined)",
            "cos 90° = 0 বলে tan 90°-এর মান সংজ্ঞায়িত নয়।",
        )
    value = getattr(math, func)(math.radians(angle))
    exact = _EXACT.get((func, int(angle))) if angle == int(angle) else None
    steps = [
        f"ধাপ ১: {func} {fmt(angle)}°-এর মান বের করতে হবে (কোণ ডিগ্রিতে)।",
    ]
    if exact:
        steps.append(f"ধাপ ২: বিশেষ কোণের মুখস্থ মান অনুযায়ী {func} {fmt(angle)}° = {exact}")
        answer = exact
    else:
        steps.append(f"ধাপ ২: হিসাব করে পাই {func} {fmt(angle)}° ≈ {fmt(value)}")
        answer = f"≈ {fmt(value)}"
    return _result(
        "trigonometry", problem, steps, answer,
        "৩০°, ৪৫°, ৬০°-এর sin/cos/tan মান মুখস্থ রাখলে বেশিরভাগ অঙ্ক সহজ হয়।",
    )


_SOLVERS = {
    "linear": solve_linear,
    "quadratic": solve_quadratic,
    "percentage": solve_percentage,
    "ratio": solve_ratio,
    "average": solve_average,
    "interest": solve_interest,
    "geometry": solve_geometry,
    "trigonometry": solve_trigonometry,
}


def detect_type(text: str) -> str | None:
    if re.search(r"(sin|cos|tan)\b", text):
        return "trigonometry"
    if "x^2" in text or "x²" in text:
        return "quadratic"
    if re.search(rf"{_NUM}\s*:\s*{_NUM}", text):
        return "ratio"
    if any(w in text for w in ("interest", "মুনাফা", "munafa", "সুদ", "shud")):
        return "interest"
    if "%" in text or "percent" in text or "শতকরা" in text or "shotkora" in text:
        # interest also uses %, but needs principal+years+keyword handled above;
        # "1000 taka 10% hare 2 bochor" without keyword:
        if len(_numbers(text)) >= 3 and any(
            w in text for w in ("bochor", "বছর", "year", "hare", "হারে")
        ):
            return "interest"
        return "percentage"
    if any(w in text for w in ("average", "গড়", "gor", "mean")):
        return "average"
    if any(
        w in text
        for w in (
            "circle", "বৃত্ত", "britto", "triangle", "ত্রিভুজ", "tribhuj",
            "rectangle", "আয়ত", "square", "বর্গ", "radius", "ব্যাসার্ধ",
            "area", "ক্ষেত্রফল", "khettrofol",
        )
    ):
        return "geometry"
    if "=" in text and "x" in text:
        return "linear"
    if len(_numbers(text)) >= 3:
        return "average"
    return None


def solve(problem: str, problem_type: str | None = None) -> dict[str, Any]:
    text = normalize(problem)
    kind = problem_type or detect_type(text)
    if kind is None or kind not in _SOLVERS:
        raise MathSolveError(
            "সমস্যাটি বোঝা যাচ্ছে না। উদাহরণ: '2x+5=15', 'x^2-5x+6=0', "
            "'500 er 20% koto', '10, 20, 30 er gor koto', 'sin 30'"
        )
    try:
        return _SOLVERS[kind](problem, text)
    except MathSolveError:
        raise
    except (ValueError, ZeroDivisionError) as exc:
        raise MathSolveError(f"হিসাব করা যায়নি: {exc}") from exc
