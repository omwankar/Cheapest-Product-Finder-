import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routes import compare, deals, products, search

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Cheapest Product Finder API...")
    await init_db()
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="Cheapest Product Finder API",
    description="AI-powered price comparison engine",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
    }


app.include_router(search.router, prefix="/api", tags=["Search"])
app.include_router(deals.router, prefix="/api", tags=["Deals"])
app.include_router(compare.router, prefix="/api", tags=["Compare"])
app.include_router(products.router, prefix="/api", tags=["Products"])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        workers=4 if not settings.DEBUG else 1,
    )
