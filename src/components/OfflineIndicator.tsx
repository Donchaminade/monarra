import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { OfflineAction } from '../types';

interface OfflineIndicatorProps {
  pendingActions: OfflineAction[];
  onSync: () => Promise<void>;
  isSyncing: boolean;
}

export default function OfflineIndicator({ pendingActions, onSync, isSyncing }: OfflineIndicatorProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showDetails, setShowDetails] = useState(false);
  const [justOnline, setJustOnline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setJustOnline(true);
      // Auto-trigger sync on network recovery
      if (pendingActions.length > 0) {
        onSync();
      }
      // Auto-hide the "just connected" success message after 4s
      setTimeout(() => {
        setJustOnline(false);
      }, 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setJustOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pendingActions, onSync]);

  return (
    <div id="offline-manager" className="relative z-40">
      {/* Floating Status Badge */}
      <div className="flex items-center gap-2">
        <button
          id="offline-details-toggle"
          onClick={() => setShowDetails(!showDetails)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all duration-300 ${
            isOnline
              ? pendingActions.length > 0
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 shadow-lg shadow-amber-500/5'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20 animate-pulse shadow-lg shadow-rose-500/10'
          }`}
        >
          {isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">En ligne</span>
              {pendingActions.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-sans font-bold text-[10px]">
                  {pendingActions.length} à sync
                </span>
              )}
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span>Hors ligne</span>
              {pendingActions.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-slate-950 font-sans font-bold text-[10px]">
                  {pendingActions.length} en attente
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {/* Synchronisation Panel (Absolute Dropdown) */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="absolute right-0 mt-2 w-72 rounded-2xl glass-card border border-white/10 p-4 shadow-xl z-50 text-left"
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-bold font-display text-white">État de Synchronisation</h4>
              <button
                onClick={() => setShowDetails(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Fermer
              </button>
            </div>

            {/* Network Status Description */}
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 mb-4">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              ) : (
                <WifiOff className="w-5 h-5 text-rose-400 flex-shrink-0" />
              )}
              <div>
                <p className="text-xs font-semibold text-white">
                  {isOnline ? 'Connexion Internet Établie' : 'Connexion Internet Perdue'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {isOnline 
                    ? 'Toutes les fonctionnalités cloud sont actives.' 
                    : 'Vos actions sont sauvegardées localement et s\'enverront dès le retour du réseau.'}
                </p>
              </div>
            </div>

            {/* Pending actions counter */}
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Actions en attente :</span>
                <span className={`font-bold font-mono ${pendingActions.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {pendingActions.length}
                </span>
              </div>

              {pendingActions.length > 0 ? (
                <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                  {pendingActions.map((action, idx) => (
                    <div key={action.id} className="text-[10px] bg-slate-950/40 p-2 rounded-lg border border-slate-900 flex justify-between items-center">
                      <span className="text-slate-300 font-medium truncate max-w-[140px]">
                        {action.type === 'create-subscription' 
                          ? `Souscription : ${action.payload.productName}` 
                          : `Paiement Échéance : ${action.payload.amount.toLocaleString()} FCFA`}
                      </span>
                      <span className="text-slate-500 text-[9px] font-mono">
                        {new Date(action.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 bg-slate-950/20 border border-dashed border-slate-800 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400/60 mx-auto mb-1" />
                  <p className="text-[10px] text-slate-400 font-medium">Aucune action en attente</p>
                </div>
              )}
            </div>

            {/* Sync Action Button */}
            {pendingActions.length > 0 && (
              <button
                id="manual-sync-btn"
                disabled={isSyncing || !isOnline}
                onClick={async () => {
                  await onSync();
                  setShowDetails(false);
                }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-lg ${
                  !isOnline
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed shadow-none'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/10'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Synchronisation...' : !isOnline ? 'Attente de connexion' : 'Synchroniser maintenant'}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Network reconnection success alert banner */}
      <AnimatePresence>
        {justOnline && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 16, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-0 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/90 backdrop-blur text-white px-5 py-3 rounded-full flex items-center gap-2.5 shadow-xl text-xs font-semibold border border-emerald-400/20"
          >
            <Wifi className="w-4.5 h-4.5 text-white animate-bounce" />
            <span>Vous êtes de nouveau en ligne ! Synchronisation en cours...</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
