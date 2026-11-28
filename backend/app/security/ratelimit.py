"""Small in-memory sliding-window limiter. Fine for one process. Use Redis or a gateway for several."""
import time
from collections import defaultdict, deque

from fastapi import Depends, HTTPException

from app.core.config import config
from app.security.auth import current_user

_hits: dict[str, deque] = defaultdict(deque)


def rate_limit(user: str = Depends(current_user)) -> str:
    now = time.monotonic()
    q = _hits[user]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= config.rate_limit_per_min:
        raise HTTPException(status_code=429, detail="too many requests")
    q.append(now)
    return user
