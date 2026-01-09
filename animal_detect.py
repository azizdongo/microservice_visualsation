import cv2
from ultralytics import YOLO
import requests
import sys
import os

# --- CONFIGURATION ---
API_URL = "http://localhost:8000/api/videos"
NOM_VIDEO = "people.mp4" 
MODELE_IA = "yolov8m.pt" # Modèle Medium (Plus précis)

# --- FILTRE : LISTE DES IDS D'ANIMAUX (Dataset COCO) ---
# 14: Bird, 15: Cat, 16: Dog, 17: Horse, 18: Sheep, 
# 19: Cow, 20: Elephant, 21: Bear, 22: Zebra, 23: Giraffe
IDS_ANIMAUX = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23] 

# Si vous voulez aussi détecter les humains, décommentez la ligne ci-dessous :
# IDS_ANIMAUX.append(0) # 0 = Person

def traiter_video(nom_fichier):
    print(f"🚀 Démarrage du POD DETECTION (ANIMAUX SEULEMENT) pour : {nom_fichier}")
    
    # 1. Signaler le début
    requests.post(API_URL, json={
        "id": "video_reel_01",
        "filename": nom_fichier,
        "status": "Processing",
        "video_url": "",
        "metadata": {"step": "Filtrage des animaux en cours..."}
    })

    print("🧠 Chargement du modèle YOLO...")
    model = YOLO(MODELE_IA) 
    
    chemin_video = f"backend/static/{nom_fichier}"
    
    if not os.path.exists(chemin_video):
        print(f"❌ ERREUR : Fichier introuvable : {chemin_video}")
        return

    cap = cv2.VideoCapture(chemin_video)
    animaux_trouves = set()
    
    print("👁️  Analyse en cours (Seuls les animaux seront retenus)...")
    
    frame_count = 0
    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            break
            
        frame_count += 1
        if frame_count % 3 != 0: 
            continue

        # Détection
        results = model(frame, verbose=False)

        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0]) # L'ID de l'objet (ex: 0 pour humain, 16 pour chien)
                conf = float(box.conf[0])
                nom_objet = model.names[class_id]
                
                # DOUBLE CONDITION :
                # 1. On est sûr à plus de 40%
                # 2. L'objet est dans notre liste d'animaux autorisés
                if conf > 0.4 and class_id in IDS_ANIMAUX:
                    animaux_trouves.add(nom_objet)

    cap.release()
    
    # Traduction simple (Optionnel, pour faire joli en français)
    traductions = {
        "bird": "Oiseau", "cat": "Chat", "dog": "Chien", "horse": "Cheval",
        "sheep": "Mouton", "cow": "Vache", "elephant": "Éléphant",
        "bear": "Ours", "zebra": "Zèbre", "giraffe": "Girafe", "person": "Humain"
    }
    liste_finale = [traductions.get(a, a) for a in animaux_trouves]

    print(f"✅ Analyse terminée. Animaux trouvés : {liste_finale}")

    # 3. Envoyer les résultats
    payload_final = {
        "id": "video_reel_01",
        "filename": nom_fichier,
        "status": "Processed",
        "video_url": f"http://localhost:8000/static/{nom_fichier}",
        "metadata": {
            "language": "Non détecté",
            "animals_detected": liste_finale,
            "resolution": "Originale"
        }
    }
    
    requests.post(API_URL, json=payload_final)
    print("📡 Résultats filtrés envoyés au Dashboard !")

if __name__ == "__main__":
    traiter_video(NOM_VIDEO)