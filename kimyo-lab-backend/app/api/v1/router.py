from fastapi import APIRouter

from app.api.v1.endpoints import ai, auth, chemistry, education, payments_admin
from app.core.exceptions import api_ok

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(chemistry.router)
api_router.include_router(ai.router)
api_router.include_router(education.router)
api_router.include_router(payments_admin.router)


@api_router.get("/system/health", tags=["System"])
@api_router.get("/admin/system/health", tags=["System"])
async def system_health():
    return api_ok({"status": "healthy", "service": "kimyo-lab-backend", "version": "1.0.0"})
