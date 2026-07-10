from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.database import engine, Base
from app.api.auth import router as auth_router
from app.api.scores import router as scores_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Valorant Training Range API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(scores_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Valorant Training Range API"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
