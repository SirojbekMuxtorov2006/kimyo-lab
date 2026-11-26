from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import api_ok, register_exception_handlers
from app.core.logging import setup_logging
from app.database.base import Base
from app.database.connection import engine
import app.models  # noqa: F401

settings = get_settings()
logger = setup_logging(settings.DEBUG)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    logger.info("Starting %s backend (%s)", settings.APP_NAME, settings.APP_ENV)
    if settings.APP_ENV == "development" and settings.DATABASE_URL.startswith("sqlite"):
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


def create_app() -> FastAPI:
    app = FastAPI(
        title=f"{settings.APP_NAME} API",
        description="O‘zbekiston uchun AI Kimyo Ta'lim Ekotizimi — FastAPI + PostgreSQL + Google OAuth + Telegram Bot (@KimyoLabBot)",
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-CSRF-Token", "X-Signature"],
    )

    register_exception_handlers(app)
    app.include_router(api_router)

    @app.get("/health", tags=["System"])
    async def health():
        return api_ok({"status": "ok", "app": settings.APP_NAME})

    return app


app = create_app()
