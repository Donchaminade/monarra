import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Trash2, X, Check, AlertCircle, Sparkles } from 'lucide-react';

interface ProfileAvatarEditorProps {
  profilePicture?: string;
  onSave: (base64Image: string) => void;
  onDelete: () => void;
}

export default function ProfileAvatarEditor({ profilePicture, onSave, onDelete }: ProfileAvatarEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<'camera' | 'upload' | null>(null);
  
  // Camera States
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string>('');
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  
  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera stream when component unmounts or mode changes
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setIsCameraLoading(true);
    setCameraError('');
    setTempImage(null);
    try {
      if (cameraStream) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 400 },
          height: { ideal: 400 }
        },
        audio: false
      });

      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.error("Erreur de lecture du flux vidéo :", err);
        });
      }
    } catch (err: any) {
      console.error('Erreur accès caméra:', err);
      if (err.name === 'NotAllowedError') {
        setCameraError('Permission refusée. Veuillez autoriser l\'accès à la caméra dans vos paramètres de navigateur.');
      } else if (err.name === 'NotFoundError') {
        setCameraError('Aucune caméra trouvée sur cet appareil.');
      } else {
        setCameraError('Impossible d\'accéder à la caméra. Veuillez utiliser l\'importation de fichiers.');
      }
    } finally {
      setIsCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Set canvas dimensions to a square matching the video height/width
        const size = Math.min(video.videoWidth, video.videoHeight) || 400;
        canvas.width = size;
        canvas.height = size;
        
        // Center crop calculation
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;

        ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setTempImage(dataUrl);
          stopCamera();
        } catch (error) {
          console.error("Erreur d'export de l'image :", error);
          setCameraError("Impossible de capturer l'image.");
        }
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setTempImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSave = () => {
    if (tempImage) {
      onSave(tempImage);
      closeModal();
    }
  };

  const closeModal = () => {
    stopCamera();
    setIsOpen(false);
    setActiveMode(null);
    setTempImage(null);
    setCameraError('');
  };

  const openModal = (mode: 'camera' | 'upload') => {
    setIsOpen(true);
    setActiveMode(mode);
    setTempImage(null);
    setCameraError('');
    if (mode === 'camera') {
      // Start camera automatically with a small delay to let the modal mount
      setTimeout(() => {
        startCamera();
      }, 150);
    }
  };

  return (
    <div id="profile-avatar-editor" className="flex flex-col items-center sm:items-start gap-4 w-full">
      <div className="flex flex-col sm:flex-row items-center gap-5 w-full">
        {/* Profile Avatar Frame with Interactive Hover State */}
        <div className="relative group w-24 h-24 rounded-full overflow-hidden border-2 border-blue-500/30 bg-slate-950 flex items-center justify-center shadow-lg shadow-blue-500/5 transition-all hover:border-blue-500 flex-shrink-0">
          {profilePicture ? (
            <img 
              src={profilePicture} 
              alt="Photo de profil" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 bg-slate-900 font-bold text-2xl font-sans uppercase">
              <Camera className="w-8 h-8 text-slate-400" />
            </div>
          )}
          
          {/* Subtle Hover Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
            <span className="text-[10px] font-bold text-white font-mono uppercase tracking-wider">Modifier</span>
          </div>
        </div>

        {/* Buttons Control Panel */}
        <div className="flex flex-col gap-2.5 w-full sm:w-auto">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
            <button
              type="button"
              onClick={() => openModal('camera')}
              className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              <Camera className="w-3.5 h-3.5" />
              Prendre une photo
            </button>
            <button
              type="button"
              onClick={() => openModal('upload')}
              className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700/60"
            >
              <Upload className="w-3.5 h-3.5" />
              Importer
            </button>
            {profilePicture && (
              <button
                type="button"
                onClick={onDelete}
                className="py-2.5 sm:py-2 px-3.5 sm:px-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                title="Supprimer la photo"
              >
                <Trash2 className="w-4 h-4" />
                <span className="sm:hidden text-xs font-bold">Supprimer la photo</span>
              </button>
            )}
          </div>
          <p className="text-[10px] text-slate-500 text-center sm:text-left font-mono">
            Format carré recommandé (JPG ou PNG), stocké localement.
          </p>
        </div>
      </div>

      {/* MODAL LIGHTBOX DIALOG OVERLAY */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-4 sm:p-6 relative flex flex-col space-y-4 my-auto">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
              <span className="text-sm font-bold text-white flex items-center gap-1.5 font-display">
                {activeMode === 'camera' ? (
                  <>
                    <Camera className="w-4 h-4 text-blue-400" />
                    Utiliser la caméra
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-blue-400" />
                    Importer un fichier image
                  </>
                )}
              </span>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ERROR ALERT */}
            {cameraError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl font-mono flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{cameraError}</span>
              </div>
            )}

            {/* CAMERA MODE PANEL */}
            {activeMode === 'camera' && !tempImage && (
              <div className="flex flex-col items-center space-y-4">
                {/* Video viewport frame */}
                <div className="relative w-full max-w-[280px] aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-black flex items-center justify-center shadow-inner">
                  {isCameraLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950">
                      <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                      <span className="text-[10px] text-slate-500 font-mono">Démarrage caméra...</span>
                    </div>
                  )}
                  <video 
                    ref={videoRef} 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover transform scale-x-[-1]" // mirror view for natural selfie feel
                  />
                  
                  {/* Camera lens corner graphic borders */}
                  <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-blue-500/50" />
                  <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-blue-500/50" />
                  <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-blue-500/50" />
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-blue-500/50" />
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full justify-center">
                  <button
                    type="button"
                    onClick={handleCapture}
                    disabled={!cameraStream || isCameraLoading}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 cursor-pointer w-full sm:w-auto"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                    Capturer la photo
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={isCameraLoading}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer w-full sm:w-auto text-center"
                  >
                    Réessayer
                  </button>
                </div>
              </div>
            )}

            {/* FILE UPLOAD DRAG-AND-DROP PANEL */}
            {activeMode === 'upload' && !tempImage && (
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full py-10 px-4 sm:px-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center gap-3 transition-all cursor-pointer ${
                  isDragging 
                    ? 'border-blue-500 bg-blue-500/5' 
                    : 'border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                
                <div className="p-3 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                  <Upload className="w-5 h-5 text-blue-400" />
                </div>
                
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white font-sans px-2">
                    Glissez-déposez votre image ici ou <span className="text-blue-400 hover:underline">parcourez vos fichiers</span>
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Format PNG, JPG ou WEBP jusqu'à 5 Mo
                  </p>
                </div>
              </div>
            )}

            {/* PREVIEW & CONFIRM CAPTURE SECTION */}
            {tempImage && (
              <div className="flex flex-col items-center space-y-4">
                <span className="text-[11px] text-slate-400 font-mono text-center block">Aperçu du recadrage :</span>
                
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-2 border-emerald-500 shadow-lg shadow-emerald-500/10">
                  <img 
                    src={tempImage} 
                    alt="Aperçu temporaire" 
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full justify-center">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer w-full sm:w-auto"
                  >
                    <Check className="w-4 h-4" />
                    Valider la photo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTempImage(null);
                      if (activeMode === 'camera') {
                        startCamera();
                      }
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer w-full sm:w-auto text-center"
                  >
                    Recommencer
                  </button>
                </div>
              </div>
            )}

            {/* FOOTER TIPS */}
            <div className="pt-2 border-t border-slate-800/40 text-[10px] text-slate-500 text-center font-mono">
              Note : L'image reste localement stockée dans la mémoire de votre navigateur et n'est jamais transmise à des tiers.
            </div>

            {/* Invisible canvas used for capturing video frame */}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        </div>
      )}
    </div>
  );
}
