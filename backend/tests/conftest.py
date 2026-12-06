# OWNER: Kishan Sah
# GitHub: https://github.com/Kishan-shah12
import sys
from pathlib import Path

# Ensure backend directory and repository root are in sys.path for test discovery and imports
_BACKEND_DIR = Path(__file__).resolve().parent.parent
_REPO_ROOT = _BACKEND_DIR.parent
for _p in (str(_REPO_ROOT), str(_BACKEND_DIR)):
    if _p not in sys.path:
        sys.path.insert(0, _p)
