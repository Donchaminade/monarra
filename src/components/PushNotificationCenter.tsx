import { Bell, BellOff, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PushNotification } from '../types';

interface PushNotificationCenterProps {
  notifications: PushNotification[];
  permissionStatus: NotificationPermission;
  onRequestPermission: () => Promise<void>;
  onClearAll: () => void;
  onMarkAllRead: () => void;
  onSendMockNotification: (title: string, body: string, type?: 'info' | 'payment' | 'sync' | 'success') => void;
}

export default function PushNotificationCenter({
  notifications,
  permissionStatus,
  onRequestPermission,
  onClearAll,
  onMarkAllRead,
  onSendMockNotification,
}: PushNotificationCenterProps) {

  const getIconColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'payment': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'sync': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-slate-800 text-slate-300 border-slate-700/50';
    }
  };

  return (
    <div id="push-notification-center" className="space-y-6">
      
      {/* Configuration Section */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 font-mono">
              Notifications Push
            </span>
            <h3 className="text-xl font-bold font-display text-white">
              Alertes en Temps Réel
            </h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Activez les notifications système pour rester informé de l'état de vos contrats et de la synchronisation de vos paiements.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {permissionStatus === 'granted' ? (
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2.5 rounded-2xl text-xs font-semibold w-full sm:w-auto justify-center">
                <Bell className="w-4 h-4" />
                Notifications Actives
              </div>
            ) : permissionStatus === 'denied' ? (
              <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2.5 rounded-2xl text-xs font-semibold w-full sm:w-auto justify-center">
                <BellOff className="w-4 h-4" />
                Bloqué par le Navigateur
              </div>
            ) : (
              <button
                id="request-notifications-btn"
                onClick={onRequestPermission}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-2xl text-xs transition-all shadow-lg shadow-blue-500/10 w-full sm:w-auto"
              >
                <Bell className="w-4 h-4" />
                Activer les Alertes
              </button>
            )}
          </div>
        </div>

        {/* Quick simulator triggers */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mb-3">Simulateur d'événements MonArra (Temps Réel)</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              onClick={() => onSendMockNotification(
                "Tranche de paiement validée !",
                "Votre échéance hebdomadaire de 15 000 FCFA a été prélevée avec succès.",
                'payment'
              )}
              className="px-3 py-2 bg-slate-950/60 border border-slate-800 hover:border-slate-700 rounded-xl text-left text-xs text-slate-300 transition-all font-medium flex flex-col gap-0.5"
            >
              <span className="text-[10px] text-amber-400 font-mono">Paiement Échéance</span>
              Régler une tranche
            </button>
            <button
              onClick={() => onSendMockNotification(
                "Nouveau contrat activé",
                "Félicitations, votre contrat pour la Moto Électrique YELKOD-X est désormais actif !",
                'success'
              )}
              className="px-3 py-2 bg-slate-950/60 border border-slate-800 hover:border-slate-700 rounded-xl text-left text-xs text-slate-300 transition-all font-medium flex flex-col gap-0.5"
            >
              <span className="text-[10px] text-emerald-400 font-mono">Validation Contrat</span>
              Nouveau contrat
            </button>
            <button
              onClick={() => onSendMockNotification(
                "Synchronisation d'arrière-plan",
                "Toutes vos transactions hors ligne ont été synchronisées avec la structure YELKOD.",
                'sync'
              )}
              className="px-3 py-2 bg-slate-950/60 border border-slate-800 hover:border-slate-700 rounded-xl text-left text-xs text-slate-300 transition-all font-medium flex flex-col gap-0.5"
            >
              <span className="text-[10px] text-blue-400 font-mono">Background Sync</span>
              Synchro en arrière-plan
            </button>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h4 className="text-sm font-bold font-display text-white">Journal des Notifications</h4>
          {notifications.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={onMarkAllRead}
                className="text-xs text-blue-400 hover:text-blue-300 font-medium"
              >
                Tout lire
              </button>
              <span className="text-slate-600">|</span>
              <button
                onClick={onClearAll}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Effacer
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-4 rounded-2xl bg-slate-900/30 border flex gap-3.5 items-start transition-all relative overflow-hidden ${
                    notif.read ? 'border-slate-800/60' : 'border-blue-500/20 bg-blue-950/5'
                  }`}
                >
                  {/* Unread marker bar */}
                  {!notif.read && (
                    <div className="absolute top-0 bottom-0 left-0 w-1 bg-blue-500" />
                  )}

                  {/* Icon */}
                  <div className={`p-2.5 rounded-xl border flex-shrink-0 ${getIconColor(notif.type)}`}>
                    <Bell className="w-4 h-4" />
                  </div>

                  {/* Content */}
                  <div className="space-y-1 flex-1 text-left">
                    <div className="flex justify-between items-start gap-2">
                      <h5 className="text-sm font-bold text-white tracking-tight leading-tight">
                        {notif.title}
                      </h5>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {notif.body}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12 rounded-3xl bg-slate-900/10 border border-dashed border-slate-800/80">
                <BellOff className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h5 className="text-sm font-semibold text-slate-400">Aucune notification</h5>
                <p className="text-xs text-slate-500 mt-1">Les événements en temps réel apparaîtront ici.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
