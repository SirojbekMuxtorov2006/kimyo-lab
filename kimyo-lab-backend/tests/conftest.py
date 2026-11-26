import os
import tempfile

# Point tests to an isolated temporary SQLite async DB before importing app
_db_fd, _db_path = tempfile.mkstemp(suffix=".db")
os.close(_db_fd)
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{_db_path}"
os.environ["APP_ENV"] = "test"
os.environ["TELEGRAM_BOT_TOKEN"] = "123456:TEST_TELEGRAM_BOT_TOKEN"
os.environ["TELEGRAM_WEBHOOK_SECRET"] = "test-webhook-secret"
os.environ["CLICK_SECRET_KEY"] = "test-click-secret"

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.database.base import Base
from app.database.connection import engine
from app.main import app


@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()
    if os.path.exists(_db_path):
        os.remove(_db_path)


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
