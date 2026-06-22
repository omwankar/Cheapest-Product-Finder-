import pickle
from pathlib import Path

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer

MODELS_DIR = Path(__file__).parent / "models"

PRODUCT_NAMES = [
    "samsung galaxy s24 ultra 256gb",
    "samsung galaxy s24 ultra 256 gb titanium black",
    "apple iphone 15 128gb blue",
    "iphone 15 128 gb blue",
    "oneplus 12 256gb silky black",
    "oneplus 12 256 gb black",
    "sony wh1000xm5 wireless headphones",
    "sony wh 1000 xm5 noise cancelling headphones",
    "boat airdopes 131 bluetooth earbuds",
    "boat airdopes 131 tws earbuds black",
    "dell inspiron 15 laptop i5 16gb",
    "dell inspiron 15 3530 intel core i5",
    "hp pavilion 15 laptop ryzen 5",
    "lenovo ideapad slim 3 amd ryzen 5",
    "lg 55 inch 4k smart tv",
    "samsung 55 inch crystal 4k tv",
    "nike air max running shoes",
    "puma running shoes men black",
    "prestige iris 750w mixer grinder",
    "prestige iris mixer grinder 750 watt",
]

POSITIVE_PAIRS = [
    (0, 1),
    (2, 3),
    (4, 5),
    (6, 7),
    (8, 9),
    (10, 11),
    (14, 15),
    (18, 19),
]

NEGATIVE_PAIRS = [
    (0, 2),
    (2, 4),
    (6, 8),
    (10, 14),
    (0, 16),
    (4, 6),
    (8, 18),
    (2, 10),
    (14, 18),
    (16, 18),
]


def _normalize(text: str) -> str:
    import re

    text = text.lower().strip()
    text = re.sub(r"[^\w\s]", "", text)
    return re.sub(r"\s+", " ", text)


def _extract_features(vec: TfidfVectorizer, name1: str, name2: str, cat_match: float) -> list[float]:
    v1 = vec.transform([name1])
    v2 = vec.transform([name2])
    from sklearn.metrics.pairwise import cosine_similarity

    tfidf_sim = float(cosine_similarity(v1, v2)[0][0])
    len_ratio = min(len(name1), len(name2)) / max(len(name1), len(name2), 1)
    return [tfidf_sim, cat_match, 0.8, len_ratio]


def train_and_save() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    normalized = [_normalize(n) for n in PRODUCT_NAMES]
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=1)
    vectorizer.fit(normalized)

    X = []
    y = []

    for i, j in POSITIVE_PAIRS:
        X.append(_extract_features(vectorizer, PRODUCT_NAMES[i], PRODUCT_NAMES[j], 1.0))
        y.append(1)

    for i, j in NEGATIVE_PAIRS:
        X.append(_extract_features(vectorizer, PRODUCT_NAMES[i], PRODUCT_NAMES[j], 0.0))
        y.append(0)

    classifier = RandomForestClassifier(n_estimators=50, random_state=42)
    classifier.fit(np.array(X), np.array(y))

    with open(MODELS_DIR / "tfidf_vectorizer.pkl", "wb") as f:
        pickle.dump(vectorizer, f)
    with open(MODELS_DIR / "ml_classifier.pkl", "wb") as f:
        pickle.dump(classifier, f)

    print(f"Models saved to {MODELS_DIR}")
