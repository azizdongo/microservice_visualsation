from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

# 1. Configuration CORS (INDISPENSABLE pour que React puisse parler à FastAPI)
# React tourne sur le port 3000, FastAPI sur le 8000. Sans ça, le navigateur bloque.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # L'adresse de votre React
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

# 2. Connexion à MongoDB
# Si vous lancez Mongo via Docker, remplacez "localhost" par le nom du service (ex: "mongo")
MONGO_URL = "mongodb://localhost:27017"
client = AsyncIOMotorClient(MONGO_URL)
db = client.vidp_database  # Nom de votre BDD
collection = db.videos     # Nom de votre collection

# 3. Modèle de données (Pydantic)
class VideoMetadata(BaseModel):
    language: Optional[str] = None
    animals_detected: List[str] = []
    resolution: Optional[str] = None

class Video(BaseModel):
    id: str
    filename: str
    status: str
    video_url: str  # URL S3 ou locale
    metadata: VideoMetadata

# 4. Routes API
@app.get("/api/videos", response_model=List[Video])
async def get_videos():
    videos = []
    cursor = collection.find({})
    async for document in cursor:
        # On convertit l'ID Mongo (ObjectId) en string si besoin, ou on l'ignore ici
        # Pour simplifier, on suppose que votre document Mongo respecte le modèle Video
        videos.append(Video(**document))
    return videos

# ... (Après la route @app.get)

@app.post("/api/videos", status_code=201)
async def create_video(video: Video):
    video_data = video.dict()
    await collection.replace_one(
        {"id": video_data["id"]}, 
        video_data, 
        upsert=True
    )
    return {"message": "Vidéo enregistrée", "id": video_data["id"]}