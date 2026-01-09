import React, { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [videos, setVideos] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- 1. Récupération des données ---
  const fetchVideos = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/videos');
      if (response.ok) {
        const data = await response.json();
        setVideos(data);
        if (!selectedId && data.length > 0) {
            setSelectedId(data[data.length - 1].id);
        }
      }
    } catch (err) {
      console.error("Erreur de connexion:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
    const interval = setInterval(fetchVideos, 2000);
    return () => clearInterval(interval);
  }, [selectedId]);

  const currentVideo = videos.find(v => v.id === selectedId) || videos[videos.length - 1];

  // Petit composant pour afficher un Pod dans la liste
  const PodStatus = ({ name, result, icon, color }) => (
    <div style={{
        backgroundColor: '#202020', padding: '12px', borderRadius: '8px', 
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px',
        borderLeft: `4px solid ${color}`
    }}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <span style={{fontSize: '1.2rem'}}>{icon}</span>
            <div>
                <div style={{fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 'bold'}}>{name}</div>
                <div style={{fontSize: '0.95rem', color: '#fff'}}>{result}</div>
            </div>
        </div>
        <div style={{color: '#2ecc71'}}>✔</div>
    </div>
  );

  return (
    <div className="App" style={{backgroundColor: '#0f0f0f', minHeight: '100vh', color: '#fff', fontFamily: 'Roboto, Arial, sans-serif', overflowX: 'hidden'}}>
      
      {/* HEADER */}
      <header style={{
          backgroundColor: '#202020', padding: '10px 30px', display: 'flex', alignItems: 'center', 
          borderBottom: '1px solid #383838', position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{color: '#ff0000', fontSize: '24px', marginRight: '10px'}}>▶</div>
        <h1 style={{margin: 0, fontSize: '1.2rem', fontWeight: 'bold'}}>VidP <span style={{color: '#aaa', fontWeight: 'normal'}}>Studio</span></h1>
      </header>
      
      <div style={{ display: 'flex', flexDirection: 'row', height: 'calc(100vh - 60px)' }}>
        
        {/* --- COLONNE GAUCHE : VIDÉO --- */}
        <div style={{ flex: '3', padding: '30px', backgroundColor: '#0f0f0f', overflowY: 'auto' }}>
            {currentVideo ? (
                <div style={{width: '100%', maxWidth: '1280px', margin: '0 auto'}}>
                    <div style={{width: '100%', aspectRatio: '16/9', backgroundColor: '#000', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 0 20px rgba(0,0,0,0.5)'}}>
                        {currentVideo.status === 'Processed' ? (
                            <video key={currentVideo.video_url} controls autoPlay style={{width: '100%', height: '100%'}}>
                                <source src={currentVideo.video_url} type="video/mp4" />
                            </video>
                        ) : (
                            <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#aaa'}}>
                                <div className="loader" style={{border: '5px solid #333', borderTop: '5px solid #ff0000', borderRadius: '50%', width: '50px', height: '50px', animation: 'spin 1s linear infinite', marginBottom: '20px'}}></div>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                <h2>Traitement Cloud en cours...</h2>
                            </div>
                        )}
                    </div>
                    <h2 style={{marginTop: '20px', fontSize: '1.5rem'}}>{currentVideo.filename}</h2>
                    <span style={{backgroundColor: currentVideo.status === 'Processed' ? '#2ba640' : '#aaa', padding: '5px 10px', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 'bold', color: '#000'}}>
                        {currentVideo.status === 'Processed' ? 'TRAITEMENT TERMINÉ' : 'EN COURS'}
                    </span>
                </div>
            ) : <p style={{textAlign: 'center', marginTop: '50px'}}>Aucune vidéo.</p>}
        </div>

        {/* --- COLONNE DROITE : RAPPORT DES PODS --- */}
        <div style={{ flex: '1', minWidth: '350px', maxWidth: '450px', backgroundColor: '#181818', borderLeft: '1px solid #383838', padding: '20px', overflowY: 'auto' }}>
            
            {currentVideo && (
                <div style={{marginBottom: '30px', borderBottom: '1px solid #383838', paddingBottom: '20px'}}>
                    <h3 style={{marginTop: 0, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px'}}>
                        📡 Rapport des Pods
                        <span style={{fontSize: '0.7rem', backgroundColor: '#333', padding: '2px 6px', borderRadius: '4px'}}>KUBERNETES</span>
                    </h3>
                    
                    {currentVideo.status === 'Processed' ? (
                        <div>
                            {/* POD 1 : DOWNSCALE */}
                            <PodStatus 
                                name="Downscale" 
                                result={currentVideo.metadata.resolution || "720p (Optimisé)"} 
                                icon="📉" color="#3498db" 
                            />

                            {/* POD 2 : LANG IDENT */}
                            <PodStatus 
                                name="LangIdent" 
                                result={currentVideo.metadata.language || "Anglais"} 
                                icon="🗣" color="#e67e22" 
                            />

                            {/* POD 3 : ANIMAL DETECT */}
                            <div style={{backgroundColor: '#202020', padding: '12px', borderRadius: '8px', marginBottom: '10px', borderLeft: '4px solid #e74c3c'}}>
                                <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px'}}>
                                    <span style={{fontSize: '1.2rem'}}>🐾</span>
                                    <div style={{fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 'bold'}}>Animal Detect Pod</div>
                                </div>
                                <div style={{display: 'flex', flexWrap: 'wrap', gap: '5px', marginLeft: '30px'}}>
                                    {currentVideo.metadata.animals_detected?.length > 0 ? 
                                        currentVideo.metadata.animals_detected.map((a, i) => (
                                            <span key={i} style={{backgroundColor: '#e74c3c', fontSize: '0.8rem', padding: '2px 8px', borderRadius: '10px'}}>{a}</span>
                                        )) : <span style={{color: '#666', fontSize: '0.9rem'}}>Rien détecté</span>
                                    }
                                </div>
                            </div>

                            {/* POD 4 : SUBTITLES */}
                            <PodStatus 
                                name="Subtitle" 
                                result="Sous-titres générés (.srt)" 
                                icon="📝" color="#9b59b6" 
                            />
                        </div>
                    ) : (
                        <div style={{color: '#aaa', fontStyle: 'italic', padding: '20px', textAlign: 'center'}}>
                            Les Pods analysent le flux vidéo...
                        </div>
                    )}
                </div>
            )}

            {/* LISTE PLAYLIST */}
            <h4 style={{color: '#aaa', textTransform: 'uppercase', fontSize: '0.8rem'}}>Vidéos récentes</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                {videos.slice(0, 2).map(video => (
                    <div key={video.id} onClick={() => setSelectedId(video.id)} style={{display: 'flex', gap: '10px', cursor: 'pointer', padding: '10px', borderRadius: '8px', backgroundColor: selectedId === video.id ? '#303030' : 'transparent', opacity: selectedId === video.id ? 1 : 0.7}}>
                        <div style={{width: '100px', height: '56px', backgroundColor: '#000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#aaa', border: video.status === 'Processing' ? '1px solid orange' : 'none'}}>
                            {video.status === 'Processed' ? '▶' : '⏳'}
                        </div>
                        <div style={{fontWeight: 'bold', fontSize: '0.9rem', color: 'white'}}>{video.filename}</div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}

export default App;