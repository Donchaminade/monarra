import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, ArrowLeft, X, HelpCircle, Check, Info } from 'lucide-react';

interface QuickGuideProps {
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface TourStep {
  targetId: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  tabId?: string; // Tab we need to switch to for this step
}

export default function QuickGuide({ onClose, activeTab, setActiveTab }: QuickGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const steps: TourStep[] = [
    {
      targetId: 'brand-header-logo',
      title: 'Bienvenue sur MonArra ! 🚀',
      content: 'Votre plateforme de financement d\'équipements essentiels (motos, congélateurs, high-tech) avec règlement échelonné flexible. Découvrez comment piloter votre compte en quelques secondes.',
      position: 'bottom',
      tabId: 'accueil'
    },
    {
      targetId: 'financial-evolution-chart-card',
      title: 'Suivi Financier Global 📊',
      content: 'Ce graphique interactif vous montre la progression de vos versements (en vert) par rapport au montant total de vos contrats (en bleu). Pratique pour garder un œil sur votre budget !',
      position: 'bottom',
      tabId: 'accueil'
    },
    {
      targetId: 'dashboard-quick-actions',
      title: 'Actions Rapides ⚡',
      content: 'D\'ici, vous pouvez accéder au catalogue de produits pour simuler de nouveaux achats ou consulter la liste de vos contrats de financement actifs.',
      position: 'top',
      tabId: 'accueil'
    },
    {
      targetId: 'offline-manager',
      title: 'Synchronisation Hors-ligne 📶',
      content: 'MonArra fonctionne même sans internet ! Vous pouvez signer des contrats ou initier des versements. Tout est stocké localement et se synchronisera dès le retour du réseau.',
      position: 'bottom',
      tabId: 'accueil'
    },
    {
      targetId: 'header-bell-btn',
      title: 'Notifications & Échéances 🔔',
      content: 'Suivez ici en temps réel les rappels de paiement à venir, la validation de vos contrats par nos équipes et le statut de livraison de vos équipements.',
      position: 'bottom',
      tabId: 'accueil'
    }
  ];

  const activeStep = steps[currentStep];

  // Auto-switch tabs if required for the current step
  useEffect(() => {
    if (activeStep.tabId && activeTab !== activeStep.tabId) {
      setActiveTab(activeStep.tabId);
    }
  }, [currentStep, activeStep.tabId, activeTab, setActiveTab]);

  // Track and calculate the target element's position on screen
  useEffect(() => {
    const updateRect = () => {
      if (!activeStep.targetId) {
        setRect(null);
        return;
      }
      
      const el = document.getElementById(activeStep.targetId);
      if (el) {
        const bounds = el.getBoundingClientRect();
        if (bounds.width > 0 && bounds.height > 0) {
          setRect(bounds);
          
          // Scroll target element into view smoothly with vertical offset padding
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          setRect(null);
        }
      } else {
        setRect(null);
      }
    };

    // Run calculations immediately and at delayed intervals for rendering changes
    updateRect();
    const t1 = setTimeout(updateRect, 150);
    const t2 = setTimeout(updateRect, 500);

    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [currentStep, activeStep.targetId, activeTab]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('monarra_tour_shown', 'true');
    onClose();
  };

  // Determine tooltip layout coordinates based on step configuration and target rect
  const getTooltipStyle = () => {
    if (!rect) {
      // Centered fallback style if target is missing/invisible
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        position: 'fixed' as const,
        width: 'calc(100% - 32px)',
        maxWidth: '380px',
      };
    }

    const spacing = 14;
    const tooltipWidth = 350;
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    // Center coordinates of target
    const targetCenterX = rect.left + rect.width / 2 + scrollX;
    const targetCenterY = rect.top + rect.height / 2 + scrollY;

    // Check boundary constraints on smaller screens, standard fallback is below the target
    let position = activeStep.position;
    if (window.innerWidth < 640) {
      position = 'bottom'; // Force bottom stack on mobile screens for spacing layout
    }

    switch (position) {
      case 'top':
        return {
          top: `${rect.top + scrollY - spacing}px`,
          left: `${Math.max(16, Math.min(window.innerWidth - tooltipWidth - 16, targetCenterX - tooltipWidth / 2))}px`,
          transform: 'translateY(-100%)',
          position: 'absolute' as const,
          width: `${tooltipWidth}px`,
        };
      case 'left':
        return {
          top: `${targetCenterY}px`,
          left: `${rect.left + scrollX - spacing}px`,
          transform: 'translate(-100%, -50%)',
          position: 'absolute' as const,
          width: `${tooltipWidth}px`,
        };
      case 'right':
        return {
          top: `${targetCenterY}px`,
          left: `${rect.right + scrollX + spacing}px`,
          transform: 'translateY(-50%)',
          position: 'absolute' as const,
          width: `${tooltipWidth}px`,
        };
      case 'bottom':
      default:
        return {
          top: `${rect.bottom + scrollY + spacing}px`,
          left: `${Math.max(16, Math.min(window.innerWidth - tooltipWidth - 16, targetCenterX - tooltipWidth / 2))}px`,
          position: 'absolute' as const,
          width: `${tooltipWidth}px`,
        };
    }
  };

  return (
    <div id="quick-app-guide-tour" className="absolute inset-0 z-50 overflow-hidden pointer-events-none">
      {/* 1. BACKGROUND HIGHLIGHT OVERLAY DIMMER */}
      <div 
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-[2px] transition-all pointer-events-auto z-45"
        onClick={handleComplete}
        style={{
          clipPath: rect ? `polygon(
            0% 0%, 
            0% 100%, 
            ${rect.left}px 100%, 
            ${rect.left}px ${rect.top}px, 
            ${rect.right}px ${rect.top}px, 
            ${rect.right}px ${rect.bottom}px, 
            ${rect.left}px ${rect.bottom}px, 
            ${rect.left}px 100%, 
            100% 100%, 
            100% 0%
          )` : undefined
        }}
      />

      {/* 2. GLOWING HIGHLIGHT OVERLAY FRAME */}
      {rect && (
        <div 
          className="absolute border-2 border-blue-500 rounded-2xl shadow-[0_0_25px_rgba(59,130,246,0.65)] transition-all duration-300 pointer-events-none z-48 animate-pulse"
          style={{
            top: `${rect.top + window.scrollY - 4}px`,
            left: `${rect.left + window.scrollX - 4}px`,
            width: `${rect.width + 8}px`,
            height: `${rect.height + 8}px`,
          }}
        />
      )}

      {/* 3. TOOLTIP CARD */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: 'spring', damping: 22, stiffness: 260 }}
          style={getTooltipStyle()}
          className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-6 pointer-events-auto z-50 flex flex-col space-y-4"
        >
          {/* Header */}
          <div className="flex justify-between items-start gap-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                <Sparkles className="w-4 h-4" />
              </span>
              <h4 className="text-sm sm:text-base font-bold font-display text-white tracking-tight leading-snug">
                {activeStep.title}
              </h4>
            </div>
            <button
              onClick={handleComplete}
              className="text-slate-500 hover:text-white transition-colors cursor-pointer p-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800/80"
              title="Fermer le guide"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body Content */}
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {activeStep.content}
          </p>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 mt-1">
            {/* Step Indicators */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                Étape {currentStep + 1} / {steps.length}
              </span>
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === currentStep ? 'w-5 bg-blue-500' : 'w-1.5 bg-slate-800 hover:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Buttons control layout */}
            <div className="flex items-center gap-2">
              {currentStep > 0 ? (
                <button
                  onClick={handlePrev}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-[11px] font-bold border border-slate-800 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Précédent
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  className="px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-400 text-[11px] font-bold transition-all cursor-pointer"
                >
                  Passer
                </button>
              )}

              <button
                onClick={handleNext}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold shadow-md shadow-blue-600/10 transition-all flex items-center gap-1 cursor-pointer"
              >
                <span>{currentStep === steps.length - 1 ? 'Terminer' : 'Suivant'}</span>
                {currentStep === steps.length - 1 ? (
                  <Check className="w-3 h-3 text-blue-200" />
                ) : (
                  <ArrowRight className="w-3 h-3 text-blue-200" />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
