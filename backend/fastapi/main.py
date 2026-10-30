"""Entrypoint delegating to app.main.

Allows running with any of:
    uvicorn app.main:create_app --factory --port 8000
    uvicorn main:create_app --factory --port 8000
    uvicorn main:app --port 8000
    python main.py
"""

import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from app.main import create_app  # noqa: E402


def __getattr__(name: str):
    if name == "app":
        return create_app()
    raise AttributeError(f"module '{__name__}' has no attribute '{name}'")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:create_app", host="0.0.0.0", port=8000, reload=True, factory=True)

