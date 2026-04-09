from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import workflows, excel, runs

app = FastAPI(
    title="SheetFlow",
    description="Excel MIS Automation Platform - macOS Version",
    version="1.0.0"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(workflows.router, prefix="/api/workflows", tags=["workflows"])
app.include_router(excel.router, prefix="/api/excel", tags=["excel"])
app.include_router(runs.router, prefix="/api/runs", tags=["runs"])


@app.get("/")
async def root():
    return {
        "name": "SheetFlow API",
        "version": "1.0.0",
        "platform": "macOS",
        "docs": "/docs"
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
