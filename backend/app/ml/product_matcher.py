import logging
import pickle
import re
from pathlib import Path
from typing import List, Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).parent / "models"


class ProductMatcher:
    def __init__(self):
        self.vectorizer: TfidfVectorizer | None = None
        self.classifier = None
        self._load_models()

    def _load_models(self) -> None:
        vectorizer_path = MODELS_DIR / "tfidf_vectorizer.pkl"
        classifier_path = MODELS_DIR / "ml_classifier.pkl"

        try:
            with open(vectorizer_path, "rb") as f:
                self.vectorizer = pickle.load(f)
            with open(classifier_path, "rb") as f:
                self.classifier = pickle.load(f)
            logger.info("ML models loaded successfully")
        except FileNotFoundError:
            logger.warning("ML models not found. Run scripts/train_ml.py first.")
            self.vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=1)
            self.classifier = None

    @staticmethod
    def normalize_text(text: str) -> str:
        text = text.lower().strip()
        text = re.sub(r"[^\w\s]", "", text)
        text = re.sub(r"\s+", " ", text)
        return text

    def tfidf_match(self, product1: str, product2: str) -> float:
        if not self.vectorizer:
            return 0.0

        try:
            vec1 = self.vectorizer.transform([product1])
            vec2 = self.vectorizer.transform([product2])
            similarity = cosine_similarity(vec1, vec2)[0][0]
            return float(similarity)
        except Exception:
            return 0.0

    def extract_features(self, p1: dict, p2: dict) -> np.ndarray:
        tfidf_sim = self.tfidf_match(p1["name"], p2["name"])
        category_match = 1.0 if p1.get("category") == p2.get("category") else 0.0
        price_p1 = p1.get("min_price", 0)
        price_p2 = p2.get("min_price", 0)
        price_diff = abs(price_p1 - price_p2) / max(price_p1, price_p2, 1)
        price_overlap = max(0, 1 - price_diff)
        len_ratio = min(len(p1["name"]), len(p2["name"])) / max(len(p1["name"]), len(p2["name"]), 1)
        return np.array([[tfidf_sim, category_match, price_overlap, len_ratio]])

    def predict_match(self, p1: dict, p2: dict) -> Tuple[bool, float]:
        tfidf_score = self.tfidf_match(p1["name"], p2["name"])
        if tfidf_score < 0.5:
            return False, tfidf_score

        if not self.classifier:
            return tfidf_score >= 0.75, tfidf_score

        features = self.extract_features(p1, p2)
        prediction = self.classifier.predict(features)[0]
        probability = self.classifier.predict_proba(features)[0][1]
        return bool(prediction), float(probability)

    def find_duplicates(
        self,
        new_product: dict,
        existing_products: List[dict],
        threshold: float = 0.75,
    ) -> List[Tuple[dict, float]]:
        matches = []
        for existing in existing_products:
            is_match, confidence = self.predict_match(new_product, existing)
            if is_match and confidence >= threshold:
                matches.append((existing, confidence))
        matches.sort(key=lambda x: x[1], reverse=True)
        return matches
