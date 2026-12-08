"""
OCR / document guard.

Nutrition labels, printed packaging, and paper documents often contain food words
("protein", "milk", "ingredients") that must NOT be treated as detected food items.
Visual detections from YOLO are the only source of ingredients.
"""
import re
import numpy as np
from PIL import Image

LABEL_KEYWORDS = {
    "nutrition", "nutrition facts", "ingredients", "serving size", "servings",
    "calories", "calorie", "cholesterol", "sodium", "dietary", "allergen",
    "manufactured", "best before", "expiry", "net wt", "net weight",
    "vitamin", "added sugar", "total fat", "saturated", "trans fat",
    "daily value", "% dv", "barcode",
}

# Words that appear on labels but are not edible objects in a photo
NON_INGREDIENT_OCR_TOKENS = {
    "facts", "value", "daily", "serving", "servings", "size", "total",
    "amount", "per", "about", "contains", "may", "contain", "manufactured",
    "distributed", "ingredients", "nutrition", "information", "label",
    "calories", "calorie", "kcal", "kj", "protein", "carb", "carbs",
    "carbohydrate", "fat", "fiber", "fibre", "sugar", "sugars", "sodium",
    "cholesterol", "vitamin", "calcium", "iron", "potassium", "added",
}

_FOOD_WORD_RE = re.compile(r"[a-zA-Z][a-zA-Z\s-]{1,40}")


def _extract_text(image: Image.Image) -> str:
    try:
        import pytesseract
        gray = image.convert("L")
        # Slight upscale helps small packaging text
        w, h = gray.size
        if max(w, h) < 900:
            scale = 900 / max(w, h)
            gray = gray.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        return pytesseract.image_to_string(gray) or ""
    except Exception:
        return ""


def looks_like_paper_or_document(image: Image.Image) -> bool:
    """Bright, relatively flat images (paper, printouts, screenshots of labels)."""
    arr = np.array(image.convert("L"), dtype=np.float32)
    if arr.size == 0:
        return False
    mean = float(arr.mean())
    std = float(arr.std())
    bright_ratio = float((arr > 200).mean())
    # Typical white paper / printed sheet
    return bright_ratio > 0.58 and mean > 170 and std < 70


def analyze_text(image: Image.Image):
    """
    Returns:
      is_label: True if this is a nutrition label / document, not plated food
      raw_text: OCR string (may be empty if tesseract is missing)
      food_like_tokens: tokens that look like food names (never auto-logged)
    """
    raw = _extract_text(image)
    lowered = raw.lower()
    keyword_hits = sum(1 for kw in LABEL_KEYWORDS if kw in lowered)

    tokens = [t.strip().lower() for t in _FOOD_WORD_RE.findall(lowered)]
    food_like = [
        t for t in tokens
        if t not in NON_INGREDIENT_OCR_TOKENS and len(t) >= 3
    ]

    is_label = keyword_hits >= 2 or (
        keyword_hits >= 1 and looks_like_paper_or_document(image)
    )

    return {
        "is_label": is_label,
        "raw_text": raw.strip(),
        "keyword_hits": keyword_hits,
        "food_like_tokens": food_like[:20],
        "is_document": looks_like_paper_or_document(image),
    }
