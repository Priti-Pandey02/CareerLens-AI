from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check() -> dict:
    """Return service health status."""
    return {
        "success": True,
        "message": "CareerLens AI Python AI Service is running!",
    }
