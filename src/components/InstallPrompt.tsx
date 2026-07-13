import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, X, Share2, PlusSquare } from 'lucide-react';

interface InstallPromptProps {
  forceShowTrigger?: boolean;
  onDismissForceTrigger?: () => void;
}

export default function InstallPrompt({ forceShowTrigger = false, onDismissForceTrigger }: InstallPromptProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode
    const checkStandalone = () => {
      const isMyStandalone = 
        window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true;
      setIsStandalone(isMyStandalone);
    };

    checkStandalone();

    // Check if iOS
    const checkPlatform = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const ios = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(ios);
    };

    checkPlatform();

    // Capture beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Don't show if dismissed recently (e.g. within 1 day)
      const lastDismissed = localStorage.getItem('monarra_install_dismissed');
      const now = Date.now();
      
      if (!lastDismissed || now - parseInt(lastDismissed) > 24 * 60 * 60 * 1000) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If forced to show via trigger from main UI
    if (forceShowTrigger) {
      setShowPrompt(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [forceShowTrigger]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`[PWA Install] User choice: ${outcome}`);
      setDeferredPrompt(null);
      setShowPrompt(false);
    } else {
      // Fallback for when event isn't available (or on Safari/iOS)
      if (isIOS) {
        // We show the iOS guidance panel
        console.log('[PWA Install] iOS installation manual guide');
      } else {
        alert("Pour installer cette application sur votre ordinateur ou Android : Cliquez sur les trois petits points du navigateur en haut à droite, puis sur 'Installer MonArra'.");
      }
    }
    if (onDismissForceTrigger) onDismissForceTrigger();
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('monarra_install_dismissed', Date.now().toString());
    if (onDismissForceTrigger) onDismissForceTrigger();
  };

  // If already standalone and not forced to show, do not render
  if (isStandalone && !forceShowTrigger) {
    return null;
  }

  // If there's no deferred prompt and we aren't on iOS, only show if forced
  const isAvailableForInstall = deferredPrompt !== null || isIOS;
  if (!isAvailableForInstall && !forceShowTrigger) {
    return null;
  }

  return (
    <AnimatePresence>
      {showPrompt && (
        <div id="install-prompt-overlay" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="w-full max-w-md rounded-3xl glass-card p-6 shadow-2xl relative border border-white/10 overflow-hidden"
          >
            {/* Background Accent Flare */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Close Button */}
            <button
              id="close-install-prompt-btn"
              onClick={handleDismiss}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800/40 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logo and App Title */}
            <div className="flex items-center gap-4 mb-5">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-lg border border-slate-700 bg-slate-900 flex-shrink-0">
                <img
                  src="/logo.jpg"
                  alt="MonArra Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-xs font-semibold tracking-wider text-blue-400 uppercase font-mono">PWA Optimisée</span>
                <h3 className="text-xl font-bold font-display text-white mt-0.5">Installer MonArra</h3>
              </div>
            </div>

            {/* Explanatory Text */}
            <div className="mb-6">
              <p className="text-sm text-slate-300 leading-relaxed">
                Ajoutez <strong className="text-white">MonArra</strong> sur votre écran d'accueil pour profiter d'une utilisation hors ligne fluide, d'un accès ultra-rapide et de notifications instantanées pour vos échéances.
              </p>
            </div>

            {/* Conditional install instructions based on platform */}
            {isIOS ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6 text-sm text-slate-300 space-y-3">
                <p className="font-semibold text-white text-xs uppercase tracking-wider font-mono">Instructions pour iOS & Safari :</p>
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-slate-800 rounded text-blue-400 mt-0.5">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <p>1. Cliquez sur le bouton <span className="font-semibold text-white">Partager</span> dans la barre d'outils Safari.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-slate-800 rounded text-blue-400 mt-0.5">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <p>2. Faites défiler et sélectionnez <span className="font-semibold text-white">"Sur l'écran d'accueil"</span>.</p>
                </div>
              </div>
            ) : null}

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                id="cancel-install-btn"
                onClick={handleDismiss}
                className="flex-1 py-3 px-4 rounded-2xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 text-sm font-semibold transition-all"
              >
                Plus tard
              </button>
              
              {!isIOS ? (
                <button
                  id="confirm-install-btn"
                  onClick={handleInstallClick}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 py-3 px-4 rounded-2xl text-sm font-semibold transition-all"
                >
                  <Download className="w-4.5 h-4.5" />
                  Installer
                </button>
              ) : (
                <button
                  id="dismiss-ios-guide-btn"
                  onClick={handleDismiss}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 py-3 px-4 rounded-2xl text-sm font-semibold transition-all"
                >
                  J'ai compris !
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
