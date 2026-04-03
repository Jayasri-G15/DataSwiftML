import os
import re
from typing import List


def validate_file_extension(filename: str, allowed: List[str]) -> bool:
    ext = os.path.splitext(filename)[1].lower()
    return ext in allowed


def validate_file_size(size_bytes: int, max_bytes: int) -> bool:
    return size_bytes <= max_bytes


def sanitize_column_name(name: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_]", "_", str(name))
