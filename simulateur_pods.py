import requests
import time
import random

# Configuration
API_URL = "http://localhost:8000/api/videos"
NOM_VIDEO = "people.mp4"  # <--- Le nom exact de votre fichier dans backend/static/

def lancer_simulation():
    print(f"🎥 DÉMARRAGE DU PIPELINE VIDP POUR : {NOM_VIDEO}")
    
    # --- PHASE 1 : Prise en charge ---
    print("1️⃣  Envoi au Load Balancer...")
    payload_init = {
        "id": "video_demo_01",
        "filename": NOM_VIDEO,
        "status": "Processing",
        "video_url": "", 
        "metadata": {
            "step": "Analyse en cours par les Pods..."
        }
    }
    try:
        requests.post(API_URL, json=payload_init)
        print("   ✅ Statut 'Processing' envoyé au Dashboard.")
    except Exception as e:
        print(f"   ❌ Erreur de connexion à l'API : {e}")
        return

    # --- PHASE 2 : Simulation du travail des Pods ---
    print("\n2️⃣  Traitement en cours (Simulation des Pods)...")
    
    print("   ➤ [Downscale Pod] Réduction résolution 4K -> 720p...")
    time.sleep(3) # On attend pour faire vrai
    
    print("   ➤ [LangIdent Pod] Analyse de la piste audio...")
    time.sleep(3)
    
    print("   ➤ [Animal Detect Pod] Analyse des frames (IA)...")
    time.sleep(4)
    
    # --- PHASE 3 : Agrégation des résultats (Simulation Metadata) ---
    print("\n3️⃣  Génération des résultats...")
    
    # Simulation de ce que l'IA a trouvé
    animaux_detectes = ["Lion", "Savane", "Gazelle"]
    langue_detectee = "Anglais (Documentaire)"
    
    payload_final = {
        "id": "video_demo_01",
        "filename": NOM_VIDEO,
        "status": "Processed",
        # L'URL locale qui pointe vers votre dossier static
        "video_url": f"http://localhost:8000/static/{NOM_VIDEO}",
        "metadata": {
            "language": langue_detectee,
            "animals_detected": animaux_detectes,
            "resolution": "720p (Optimisé)"
        }
    }

    # Envoi du résultat final
    requests.post(API_URL, json=payload_final)
    print("   ✅ RÉSULTATS ENVOYÉS ! La vidéo est disponible sur le Viewer.")

if __name__ == "__main__":
    lancer_simulation()