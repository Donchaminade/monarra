import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Upload, X, Check, RotateCcw, FileText, Sparkles, 
  ShieldCheck, AlertCircle, ArrowLeft, CheckCircle, CreditCard, 
  Lock, Unlock, Info, Calendar, ChevronRight, FileImage
} from 'lucide-react';
import { UserProfile } from '../types';

interface IncomeProofCaptureProps {
  userProfile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  onClose: () => void;
}

export default function IncomeProofCapture({ 
  userProfile, 
  onSaveProfile, 
  onClose 
}: IncomeProofCaptureProps) {
  const [step, setStep] = useState<'choose_type' | 'capture' | 'preview' | 'analysing' | 'success'>('choose_type');
  const [docType, setDocType] = useState<'bulletin' | 'releve' | 'commerce' | 'agricole'>('bulletin');
  
  // Camera & stream states
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [flashActive, setFlashActive] = useState(false);

  // File fallback state
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // References
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulated AI analysis state
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('');

  // Handle document types metadata
  const docTypesList = [
    {
      id: 'bulletin' as const,
      title: 'Bulletin de paie récent',
      desc: 'Dernier reçu de paie professionnelle ou contrat de travail actif.',
      icon: FileText,
      example: 'Fiche de paie de moins de 3 mois de la fonction publique ou entreprise privée.'
    },
    {
      id: 'releve' as const,
      title: 'Relevé bancaire (3 mois)',
      desc: 'Relevé des transactions bancaires montrant des revenus réguliers.',
      icon: CreditCard,
      example: 'Export PDF ou photo de relevé bancaire Société Générale, UTB, Ecobank...'
    },
    {
      id: 'commerce' as const,
      title: 'Registre du commerce (CFE)',
      desc: 'Pour commerçants et entrepreneurs locaux ou de la diaspora.',
      icon: ShieldCheck,
      example: 'Carte d\'opérateur économique ou déclaration de commerce enregistrée au Togo.'
    },
    {
      id: 'agricole' as const,
      title: 'Preuve d\'activité agricole',
      desc: 'Attestation de coopérative agricole ou de propriété terrienne productive.',
      icon: Calendar,
      example: 'Certificat de membre de coopérative, reçu d\'achat d\'intrants ou bail foncier.'
    }
  ];

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const startCamera = async () => {
    setIsCameraLoading(true);
    setCameraError(null);
    stopCamera();

    try {
      const constraints = {
        video: {
          facingMode: 'environment', // prefer back camera on phones
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
      setStep('capture');
    } catch (err: any) {
      console.error("Camera access error:", err);
      // Fallback message
      setCameraError(
        "Impossible d'accéder à l'appareil photo. Vous pouvez soumettre votre document en important un fichier."
      );
      // Automatically show file selection or stay on choose_type with error
    } finally {
      setIsCameraLoading(false);
    }
  };

  // Capture Photo
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    // Play flash effect
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 200);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Use video dimensions
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Mirror image if front camera is used (can be auto handled by browser, but we just draw directly)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64 image
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImage(dataUrl);
      stopCamera();
      setStep('preview');
    }
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      alert("Seuls les fichiers images ou PDF sont acceptés.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCapturedImage(event.target.result as string);
        setStep('preview');
      }
    };
    reader.readAsDataURL(file);
  };

  // Trigger simulated verification
  const startVerificationAnalysis = () => {
    setStep('analysing');
    setAnalysisProgress(0);
    
    const statuses = [
      { prg: 10, text: "Chargement du document sécurisé..." },
      { prg: 25, text: "Optimisation de l'image & Amélioration du contraste..." },
      { prg: 45, text: "Analyse OCR MonArra AI : Recherche des informations de revenus..." },
      { prg: 65, text: "Vérification de la conformité du justificatif..." },
      { prg: 85, text: "Calcul du coefficient de solvabilité (Score AA)..." },
      { prg: 100, text: "Finalisation du déblocage de l'échéancier flexible..." }
    ];

    let currentStatusIndex = 0;
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        const targetProgress = statuses[currentStatusIndex]?.prg || 100;
        if (prev >= 100) {
          clearInterval(interval);
          completeVerification();
          return 100;
        }
        
        // Advance progress
        if (prev < targetProgress) {
          const stepSize = Math.ceil((targetProgress - prev) / 2);
          const next = prev + stepSize;
          setAnalysisStatus(statuses[currentStatusIndex].text);
          return next;
        } else {
          currentStatusIndex = Math.min(currentStatusIndex + 1, statuses.length - 1);
          setAnalysisStatus(statuses[currentStatusIndex].text);
          return prev;
        }
      });
    }, 450);
  };

  const completeVerification = () => {
    const docName = docTypesList.find(d => d.id === docType)?.title || "Justificatif";
    
    // Save updated profile with verified status
    const updated: UserProfile = {
      ...userProfile,
      incomeProofStatus: 'verified',
      incomeProofType: docName,
      incomeProofDateSubmitted: new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      incomeProofUrl: capturedImage || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=150&q=80'
    };
    
    onSaveProfile(updated);
    setStep('success');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-left flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white font-display">
                Vérification de Solvabilité
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                Soumettre vos justificatifs pour débloquer la flexibilité de paiement
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-850 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          
          {/* STEP 1: CHOOSE DOCUMENT TYPE & CAPTURE METHOD */}
          {step === 'choose_type' && (
            <div className="space-y-5">
              <div className="bg-blue-950/20 border border-blue-500/10 p-4 rounded-2xl flex gap-3 text-xs leading-relaxed text-slate-300">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div>
                  <span className="font-bold text-white block mb-0.5">Pourquoi certifier mes revenus ?</span>
                  Pour vous protéger du surendettement, notre partenaire <strong className="text-blue-400">YELKOD</strong> certifie vos revenus. Une fois validé, vous débloquez l'accès aux plans de paiement <strong className="text-emerald-400">Trimestriels, Annuels et Personnalisés</strong> avec des tranches allégées adaptées à votre trésorerie.
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-wider">
                  Sélectionnez le type de justificatif à fournir
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {docTypesList.map((doc) => {
                    const isSelected = docType === doc.id;
                    const Icon = doc.icon;
                    return (
                      <button
                        key={doc.id}
                        onClick={() => setDocType(doc.id)}
                        className={`p-4 rounded-2xl border text-left transition-all flex gap-3.5 cursor-pointer relative overflow-hidden group ${
                          isSelected
                            ? 'bg-blue-600/10 border-blue-500 text-white'
                            : 'bg-slate-950/30 border-slate-850 hover:border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl border flex-shrink-0 flex items-center justify-center transition-all ${
                          isSelected 
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/15' 
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white leading-normal flex items-center gap-1.5">
                            {doc.title}
                            {isSelected && (
                              <CheckCircle className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                            )}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1 leading-normal">{doc.desc}</p>
                          <p className="text-[9px] text-slate-500 font-mono mt-1.5 italic bg-slate-950/60 py-1 px-2 rounded-lg border border-slate-900/50">
                            {doc.example}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ACTION: CHOICE OF SUBMISSION WAY */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={startCamera}
                  disabled={isCameraLoading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/10"
                >
                  <Camera className="w-4 h-4" />
                  {isCameraLoading ? 'Initialisation...' : 'Prendre une photo (Appareil)'}
                </button>
                
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer transition-all text-xs text-center ${
                    dragActive 
                      ? 'border-blue-500 bg-blue-500/5 text-white' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <Upload className="w-4 h-4 text-slate-400" />
                  <span>Importer un justificatif</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={handleFileInput}
                  />
                </div>
              </div>

              {cameraError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-start gap-2 leading-relaxed font-sans">
                  <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                  <span>{cameraError}</span>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: CAMERA VIEW FINDER & PHOTO CAPTURE */}
          {step === 'capture' && (
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between">
                <button
                  onClick={() => {
                    stopCamera();
                    setStep('choose_type');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white font-mono"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Changer de type
                </button>
                <span className="text-[10px] bg-blue-600/15 text-blue-400 border border-blue-500/30 font-mono py-0.5 px-2 rounded-md font-bold uppercase">
                  Appareil Actif
                </span>
              </div>

              {/* Viewfinder frame */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                
                {/* Simulated Flash */}
                <AnimatePresence>
                  {flashActive && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-white z-20"
                    />
                  )}
                </AnimatePresence>

                {/* Styled Frame Guidelines */}
                <div className="absolute inset-4 border border-dashed border-white/30 rounded-xl pointer-events-none flex items-center justify-center">
                  <div className="text-[10px] text-white/50 bg-slate-950/80 backdrop-blur-sm px-3 py-1 rounded-full font-mono">
                    Cadrez le justificatif au centre
                  </div>
                  {/* Glowing corners */}
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-500 rounded-tl-md" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-500 rounded-tr-md" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-500 rounded-bl-md" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-500 rounded-br-md" />
                  
                  {/* Laser Scan line effect */}
                  <div className="absolute left-0 right-0 h-[1.5px] bg-blue-500/60 top-1/2 animate-bounce pointer-events-none shadow-md shadow-blue-500" />
                </div>
              </div>

              {/* Hidden canvas for extraction */}
              <canvas ref={canvasRef} className="hidden" />

              <div className="w-full flex justify-center pt-2">
                <button
                  onClick={capturePhoto}
                  className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 border-4 border-white/30 hover:border-white/50 transition-all flex items-center justify-center cursor-pointer shadow-xl shadow-red-500/10 active:scale-95"
                  title="Prendre la photo"
                >
                  <div className="w-7 h-7 rounded-full bg-white" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PHOTO PREVIEW & RE-TAKE */}
          {step === 'preview' && capturedImage && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Vérification de la photo capturée</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-0.5 px-2 rounded font-mono uppercase font-bold">
                  Justificatif Capturé
                </span>
              </div>

              {/* Image Preview */}
              <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <img 
                  src={capturedImage} 
                  alt="Justificatif de revenus" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent pointer-events-none" />
              </div>

              <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Assurance de confidentialité
                </div>
                <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed leading-normal">
                  Vos documents de revenus sont stockés de manière chiffrée hors ligne sur votre appareil et ne servent qu'à valider votre éligibilité. Ils ne seront jamais partagés avec des tiers non autorisés.
                </p>
              </div>

              {/* Confirm / Retake Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => {
                    setCapturedImage(null);
                    startCamera();
                  }}
                  className="flex-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                  Reprendre la photo
                </button>
                <button
                  onClick={startVerificationAnalysis}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/15"
                >
                  <Check className="w-4 h-4" />
                  Soumettre pour validation
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: VERIFICATION ANALYSIS ANIMATION */}
          {step === 'analysing' && (
            <div className="py-8 space-y-6 flex flex-col items-center justify-center text-center">
              {/* Spinner & Scan Animation */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 border-t-4 border-b-4 border-blue-500 rounded-full animate-spin" />
                <div className="absolute inset-2 border-r-2 border-l-2 border-emerald-500/40 rounded-full animate-reverse-spin" />
                <div className="p-4 rounded-full bg-slate-900 border border-slate-800 z-10">
                  <Sparkles className="w-8 h-8 text-blue-400 animate-pulse" />
                </div>
              </div>

              <div className="space-y-3.5 max-w-sm">
                <h4 className="text-base font-bold text-white font-display">Analyse intelligente en cours...</h4>
                
                {/* Progress bar */}
                <div className="w-full bg-slate-950 border border-slate-850 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
                
                <div className="text-[10px] text-slate-500 font-mono flex justify-between">
                  <span>{analysisStatus}</span>
                  <span className="font-bold text-white">{analysisProgress}%</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850 max-w-md">
                <p className="text-[10px] text-slate-400 leading-normal">
                  L'OCR de MonArra extrait automatiquement les chiffres clés : employeur, revenus mensuels, date d'enregistrement. La validation prend généralement moins de 10 secondes.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: SUCCESS UNLOCKED FLEXIBILITY */}
          {step === 'success' && (
            <div className="py-4 space-y-6">
              <div className="flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/5">
                  <Unlock className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-white font-display">Plans Flexibles Débloqués ! 🎉</h4>
                  <p className="text-xs text-slate-400 font-mono">Justificatif certifié par l'IA MonArra & YELKOD</p>
                </div>
              </div>

              {/* Status details ticket */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4.5 space-y-3.5 font-sans">
                <div className="flex justify-between items-center text-xs border-b border-slate-850 pb-2.5">
                  <span className="text-slate-500 font-mono uppercase text-[9px]">Justificatif</span>
                  <span className="text-white font-bold">{userProfile.incomeProofType}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-850 pb-2.5">
                  <span className="text-slate-500 font-mono uppercase text-[9px]">Date d'analyse</span>
                  <span className="text-slate-400 font-mono">{userProfile.incomeProofDateSubmitted}</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-850 pb-2.5">
                  <span className="text-slate-500 font-mono uppercase text-[9px]">Niveau de Solvabilité</span>
                  <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    Excellent (Score AA)
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1">
                  <span className="text-slate-500 font-mono uppercase text-[9px]">Avantages débloqués</span>
                  <span className="text-blue-400 font-bold bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full text-[10px]">
                    Flexibilité Totale 🔓
                  </span>
                </div>
              </div>

              {/* Explanation of the benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-normal">
                <div className="bg-slate-950/40 p-3.5 border border-slate-850 rounded-xl space-y-1.5">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    Plans Trimestriels / Annuels
                  </span>
                  <span className="text-slate-400 text-[10px] block">
                    Idéal pour adapter les versements selon vos rentrées d'argent périodiques ou agricoles.
                  </span>
                </div>
                <div className="bg-slate-950/40 p-3.5 border border-slate-850 rounded-xl space-y-1.5">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400" />
                    Tranches personnalisables
                  </span>
                  <span className="text-slate-400 text-[10px] block">
                    Augmentez la durée d'engagement jusqu'à 36 mois pour réduire de 40% le montant des tranches.
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-xs transition-all text-center cursor-pointer shadow-lg shadow-emerald-600/10"
                >
                  Super, retour au catalogue !
                </button>
              </div>
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
