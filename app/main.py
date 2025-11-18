from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from app.routers import bookings, customers
from app.database import Base, engine

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HP Gas Cylinder Booking API",
    description="API for booking HP Gas cylinders",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(customers.router)
app.include_router(bookings.router)


@app.get("/", tags=["root"])
def read_root():
    """
    Root endpoint - API health check
    """
    return {
        "message": "Welcome to HP Gas Cylinder Booking API",
        "status": "active",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health", tags=["health"])
def health_check():
    """
    Health check endpoint
    """
    return {"status": "healthy"}
