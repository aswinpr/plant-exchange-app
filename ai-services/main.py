from fastapi import FastAPI

app = FastAPI(title="Plant AI Service", version="1.0.0")

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "plant-ai"}

@app.get("/")
def root():
    return {"message": "Plant AI Service is running"}