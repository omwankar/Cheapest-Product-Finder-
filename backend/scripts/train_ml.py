import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from app.ml.train_models import train_and_save

if __name__ == "__main__":
    train_and_save()
    print("ML models trained successfully!")
