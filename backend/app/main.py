from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analysis
from app.core.config import config

app = FastAPI(title="VYORA API", version="0.1.0")
if config.allowed_origins:
    app.add_middleware(CORSMiddleware, allow_origins=config.allowed_origins, allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"])
app.include_router(analysis.router)


@app.get("/health")
def health():
    return {"status": "ok"}
