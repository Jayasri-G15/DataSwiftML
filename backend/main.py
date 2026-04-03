import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
import logging

from config import settings
from utils.logger import setup_logger
from api.routes import health, data, profiling, models, ai, feedback

logger = setup_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.MODELS_DIR, exist_ok=True)
    os.makedirs(settings.REPORTS_DIR, exist_ok=True)
    yield
    logger.info("Shutting down DataSwiftML")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="AI-powered AutoML platform",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        lifespan=lifespan,
    )

    allow_origins = sorted({*settings.ALLOWED_ORIGINS, settings.FRONTEND_URL})

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_origin_regex=settings.ALLOWED_ORIGIN_REGEX,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(GZipMiddleware, minimum_size=1000)

    app.include_router(health.router, prefix="/api", tags=["Health"])
    app.include_router(data.router, prefix="/api/data", tags=["Data"])
    app.include_router(profiling.router, prefix="/api/profiling", tags=["Profiling"])
    app.include_router(models.router, prefix="/api/models", tags=["Models"])
    app.include_router(ai.router, prefix="/api/ai", tags=["AI"])
    app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])

    return app


app = create_app()
