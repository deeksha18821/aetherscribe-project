from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes.health import router as health_router
from app.routes.entities import router as entities_router
from app.routes.summarize import router as summarize_router
from app.routes.soap import router as soap_router

app = FastAPI(
    title="AetherScribe AI Microservice",
    description="Medical NLP Entity Extraction, Clinical Summarization, and Structured SOAP Report Generator",
    version="1.0.0",
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(health_router)
app.include_router(entities_router)
app.include_router(summarize_router)
app.include_router(soap_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
