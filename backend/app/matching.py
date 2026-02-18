import re
from rapidfuzz import fuzz

from app.catalog import BRANDS, LEAF_CATEGORIES, DEFAULT_CATEGORY_ID


COLOR_WORDS = [
    "black", "white", "red", "blue", "green", "gray", "grey", "silver", "gold", "pink",
    "черный", "белый", "красный", "синий", "зеленый", "серый", "серебристый", "золотой",
]

MARKETING_WORDS = [
    "new", "original", "global", "eu", "bulk", "version", "edition",
    "новый", "оригинал", "глобал", "евро", "версия", "издание",
]


def normalize_title(title: str) -> str:
    value = title.lower()
    for word in COLOR_WORDS + MARKETING_WORDS:
        value = re.sub(rf"\\b{re.escape(word)}\\b", "", value)
    value = re.sub(r"[()\\[\\]{}]", " ", value)
    value = re.sub(r"[^a-z0-9а-яё\\s\\-]", " ", value)
    value = re.sub(r"\\s+", " ", value).strip()
    return value


def extract_model(title: str) -> str | None:
    patterns = [
        r"rtx\\s?\\d{3,4}",
        r"gtx\\s?\\d{3,4}",
        r"rx\\s?\\d{3,4}",
        r"i\\d{3,5}",
        r"sm\\-?a\\d+",
        r"ryzen\\s?\\d\\s?\\d{3,4}x?3?d?",
    ]
    value = normalize_title(title)
    for pattern in patterns:
        match = re.search(pattern, value)
        if match:
            return match.group(0).replace(" ", "")
    return None


def detect_brand(title: str) -> str | None:
    hay = title.lower()
    for brand in BRANDS:
        if brand.lower() in hay:
            return brand
    return None


def detect_category(title: str) -> int:
    value = title.lower()
    for cat in LEAF_CATEGORIES:
        for rx in cat["match"]:
            if re.search(rx, value):
                return cat["id"]
    return DEFAULT_CATEGORY_ID


def match_product(title: str, candidates: list[dict]) -> dict | None:
    normalized = normalize_title(title)
    brand = detect_brand(normalized)
    model = extract_model(normalized)

    exact = []
    for candidate in candidates:
        if brand and model and candidate.get("brand") == brand and candidate.get("model") == model:
            exact.append(candidate)
    if exact:
        return exact[0]

    best = None
    best_score = 0
    for candidate in candidates:
        score = fuzz.token_sort_ratio(normalized, normalize_title(candidate["title"]))
        if score > best_score:
            best_score = score
            best = candidate

    if best_score >= 90:
        return best
    return None
