import { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PenTool, Trash2, CheckCircle, ShieldCheck } from 'lucide-react';
import { CONTRACT_LEGAL_TEMPLATE } from '../data';

interface ContractSignerProps {
  productName: string;
  price: number;
  frequency: string;
  installmentAmount: number;
  installmentsCount: number;
  buyerName: string;
  buyerPhone: string;
  recipientName?: string;
  onSignComplete: (signatureData: string) => void;
}

export default function ContractSigner({
  productName,
  price,
  frequency,
  installmentAmount,
  installmentsCount,
  buyerName,
  buyerPhone,
  recipientName,
  onSignComplete
}: ContractSignerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [signatureType, setSignatureType] = useState<'draw' | 'type'>('draw');
  const [typedName, setTypedName] = useState(buyerName || '');

  // Initialize Canvas
  useEffect(() => {
    if (signatureType === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#3b82f6'; // Blue-500
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [signatureType]);

  // Drawing Events
  const getCoordinates = (e: any) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Support touch and mouse
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: any) => {
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      setIsDrawing(true);
    }
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
      setHasSigned(true);
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setHasSigned(false);
  };

  const handleConfirmSignature = () => {
    if (signatureType === 'draw') {
      if (canvasRef.current && hasSigned) {
        const dataURL = canvasRef.current.toDataURL();
        onSignComplete(dataURL);
      }
    } else {
      if (typedName.trim().length > 1) {
        // Create simple text mockup data URL (or return typed text representation)
        onSignComplete(`text:${typedName}`);
      }
    }
  };

  const frequencyText = 
    frequency === 'weekly' ? 'Semaine' : 
    frequency === 'monthly' ? 'Mois' : 
    frequency === 'quarterly' ? 'Trimestre' : 'An';

  return (
    <div id="contract-signer-panel" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl text-left space-y-6">
      
      {/* Scrollable Legal Contract View */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
            Document Juridique
          </label>
          <div className="flex items-center gap-1.5 text-xs text-blue-400 font-semibold bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Certifié conforme MonArra
          </div>
        </div>
        
        <div className="h-44 overflow-y-auto bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-[11px] text-slate-400 leading-relaxed font-mono whitespace-pre-wrap">
          <div className="text-center font-bold text-slate-200 mb-4 border-b border-slate-800 pb-2 uppercase tracking-wide">
            CONTRAT DE SOUSCRIPTION MONARRA #{Math.floor(100000 + Math.random() * 900000)}
          </div>
          
          <p className="mb-2"><strong>DATE :</strong> {new Date().toLocaleDateString('fr-FR')}</p>
          <p className="mb-2"><strong>ACHETEUR :</strong> {buyerName} ({buyerPhone})</p>
          {recipientName && (
            <p className="mb-2"><strong>BÉNÉFICIAIRE AU TOGO (DIASPORA) :</strong> {recipientName}</p>
          )}
          <p className="mb-4"><strong>PRODUIT :</strong> {productName} - Valeur : {price.toLocaleString()} FCFA</p>
          <p className="mb-4"><strong>ÉCHÉANCIER :</strong> {installmentsCount} tranches de {installmentAmount.toLocaleString()} FCFA payables par {frequencyText}.</p>
          
          {CONTRACT_LEGAL_TEMPLATE}
        </div>
      </div>

      {/* Signature Switcher */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
            Signature Numérique
          </label>
          <div className="flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
            <button
              onClick={() => setSignatureType('draw')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                signatureType === 'draw' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Dessiner
            </button>
            <button
              onClick={() => setSignatureType('type')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                signatureType === 'type' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Saisir
            </button>
          </div>
        </div>

        {/* Drawing Canvas */}
        {signatureType === 'draw' ? (
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={400}
              height={140}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-36 border border-slate-800 rounded-xl bg-slate-950/90 cursor-crosshair touch-none shadow-inner"
            />
            
            {/* Guide Help Overlay */}
            {!hasSigned && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs text-slate-500 font-medium font-mono gap-1.5 bg-transparent">
                <PenTool className="w-4 h-4 text-slate-600" />
                Signez ici avec votre doigt ou souris
              </div>
            )}

            {/* Clear Button */}
            {hasSigned && (
              <button
                onClick={clearCanvas}
                className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-all flex items-center gap-1 text-[10px] font-mono font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Effacer
              </button>
            )}
          </div>
        ) : (
          /* Text Signature */
          <div className="space-y-2">
            <input
              type="text"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder="Saisissez votre nom complet"
              className="w-full px-4 py-3 rounded-xl glass-input font-mono text-sm text-white"
            />
            {typedName.trim().length > 1 && (
              <div className="border border-slate-800 rounded-xl bg-slate-950/60 p-4 text-center">
                <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider mb-2">Aperçu de la signature stylisée</p>
                <p className="text-3xl text-blue-400 font-display italic tracking-wide select-none py-1">
                  {typedName}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Signature confirmation action */}
      <button
        id="confirm-signature-btn"
        disabled={signatureType === 'draw' ? !hasSigned : typedName.trim().length < 2}
        onClick={handleConfirmSignature}
        className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg ${
          (signatureType === 'draw' ? hasSigned : typedName.trim().length >= 2)
            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
        }`}
      >
        <CheckCircle className="w-4.5 h-4.5" />
        Valider et signer le contrat sans paperasse
      </button>

      <p className="text-[10px] text-slate-500 text-center font-mono leading-relaxed">
        En validant ce contrat, vous acceptez les conditions de vente de la structure YELKOD et autorisez le prélèvement des tranches de paiement associées à votre mode de paiement de référence.
      </p>
    </div>
  );
}
