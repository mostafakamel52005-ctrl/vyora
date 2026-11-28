"""Verifies the Supabase access token (JWT) on every protected route."""
import jwt
from fastapi import Header, HTTPException

from app.core.config import config


def current_user(authorization: str = Header(default="")) -> str:
    if not config.supabase_jwt_secret:
        raise HTTPException(status_code=503, detail="auth not configured")
    if not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="missing token")
    token = authorization[7:]
    try:
        claims = jwt.decode(token, config.supabase_jwt_secret, algorithms=["HS256"], audience="authenticated")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="invalid token")
    sub = claims.get("sub")
    if not sub:
        raise HTTPException(status_code=401, detail="invalid token")
    return sub
