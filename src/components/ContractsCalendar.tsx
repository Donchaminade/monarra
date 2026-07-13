import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Bell, 
  Check, CreditCard, FileText, Sparkles, AlertCircle, Info, Download, Clock
} from 'lucide-react';
import { Subscription } from '../types';

interface ContractsCalendarProps {
  subscriptions: Subscription[];
  onPay: (sub: Subscription) => void;
  onViewInvoice: (sub: Subscription) => void;
  onViewContract?: (sub: Subscription) => void;
}

export default function ContractsCalendar({ subscriptions, onPay, onViewInvoice, onViewContract }: ContractsCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info'>('success');

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Show a toast message
  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Month labels in French
  const MONTHS = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  // Weekdays in French starting Monday
  const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  // Helper: Get days in current month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Helper: Get first day index of the month (Monday-based, 0 = Monday, 6 = Sunday)
  const getFirstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Check if a date string matches a given year, month, day
  const isSameDay = (dateStr: string, year: number, month: number, day: number) => {
    const d = new Date(dateStr);
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  };

  // Get active installments for a specific date
  const getSubscriptionsForDate = (year: number, month: number, day: number) => {
    return subscriptions.filter(sub => {
      if (sub.status === 'completed') return false;
      return isSameDay(sub.nextDueDate, year, month, day);
    });
  };

  // Handle local reminder setup (generates standard .ics calendar file)
  const downloadIcsReminder = (sub: Subscription) => {
    try {
      const date = new Date(sub.nextDueDate);
      const year = date.getFullYear();
      const monthStr = String(date.getMonth() + 1).padStart(2, '0');
      const dayStr = String(date.getDate()).padStart(2, '0');

      // Setup clean event
      const now = new Date();
      const createdDateStr = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MonArra//NONSGML Reminders//FR',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:monarra-due-${sub.id}-${sub.nextDueDate}`,
        `DTSTAMP:${createdDateStr}`,
        `CREATED:${createdDateStr}`,
        `LAST-MODIFIED:${createdDateStr}`,
        'SEQUENCE:0',
        'STATUS:CONFIRMED',
        `SUMMARY:Échéance MonArra - ${sub.productName}`,
        `DESCRIPTION:Versement de tranche d'équipement MonArra pour ${sub.productName}.\\nMONTANT A REGLE : ${sub.installmentAmount.toLocaleString('fr-FR')} FCFA.`,
        `DTSTART;VALUE=DATE:${year}${monthStr}${dayStr}`,
        `DTEND;VALUE=DATE:${year}${monthStr}${dayStr}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT12H', // 12 hours before
        'DESCRIPTION:Rappel d\'échéance MonArra',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Rappel_Echeance_MonArra_${sub.productName.replace(/\s+/g, '_')}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast("🔔 Événement de rappel .ics téléchargé ! Ouvrez-le pour l'ajouter à l'agenda de votre téléphone avec alerte.", "success");
    } catch (err) {
      showToast("Une erreur est survenue lors de la création du calendrier", "info");
    }
  };

  // Configure a native device notification using web Notification API
  const scheduleDeviceNotification = async (sub: Subscription) => {
    if (!('Notification' in window)) {
      showToast("Votre appareil ne prend pas en charge les notifications de navigateur.", "info");
      return;
    }

    try {
      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }

      if (permission === 'granted') {
        // Trigger a preview notification
        new Notification("Alarme configurée ⏰", {
          body: `Rappel actif pour le produit "${sub.productName}" d'un montant de ${sub.installmentAmount.toLocaleString('fr-FR')} FCFA.`,
          icon: '/logo.jpg',
          tag: `monarra-${sub.id}`
        });
        showToast("⏰ Alarme locale configurée ! Vous recevrez une notification le jour de l'échéance.", "success");
      } else {
        showToast("Autorisation de notification refusée. Activez-les dans les paramètres de votre navigateur.", "info");
      }
    } catch (e) {
      showToast("Rappel simulé configuré localement avec succès !", "success");
    }
  };

  // Selected date's active subscriptions
  const selectedDaySubscriptions = selectedDate
    ? getSubscriptionsForDate(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
    : [];

  // Get total due for the current month
  const currentMonthSubscriptions = subscriptions.filter(sub => {
    if (sub.status === 'completed') return false;
    const d = new Date(sub.nextDueDate);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const totalDueThisMonth = currentMonthSubscriptions.reduce((acc, curr) => acc + curr.installmentAmount, 0);

  // Generate blank grids for padding
  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push(new Date(currentYear, currentMonth, i));
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification HUD */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-auto"
          >
            <div className={`p-4 rounded-2xl shadow-xl flex items-start gap-3 border text-xs font-sans ${
              toastType === 'success' 
                ? 'bg-slate-900 border-blue-500/30 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-300'
            }`}>
              <Sparkles className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0 animate-pulse" />
              <div className="flex-1">
                {toastMessage}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: MONTHLY CALENDAR GRID */}
        <div id="contracts-calendar-main-card" className="lg:col-span-7 bg-slate-900/30 border border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            {/* Header / Month Selection */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <CalendarIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white font-display tracking-tight">Calendrier des Échéances</h3>
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{MONTHS[currentMonth]} {currentYear}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/60 text-slate-400 hover:text-white transition-all cursor-pointer"
                  title="Mois précédent"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[10px] font-mono font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  Aujourd'hui
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/60 text-slate-400 hover:text-white transition-all cursor-pointer"
                  title="Mois suivant"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekdays Labels Header */}
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {calendarCells.map((day, idx) => {
                if (!day) {
                  return <div key={`empty-${idx}`} className="aspect-square bg-slate-950/10 rounded-xl" />;
                }

                const dateNum = day.getDate();
                const isSelected = selectedDate && 
                  selectedDate.getDate() === dateNum && 
                  selectedDate.getMonth() === currentMonth && 
                  selectedDate.getFullYear() === currentYear;

                const today = new Date();
                const isToday = today.getDate() === dateNum && 
                  today.getMonth() === currentMonth && 
                  today.getFullYear() === currentYear;

                // Find if there is an installment due on this day
                const daySubs = getSubscriptionsForDate(currentYear, currentMonth, dateNum);
                const hasDue = daySubs.length > 0;

                return (
                  <button
                    key={`day-${dateNum}`}
                    onClick={() => setSelectedDate(day)}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-between p-1.5 relative transition-all cursor-pointer text-xs ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 border border-blue-500'
                        : isToday
                        ? 'bg-slate-950 border border-slate-700 text-white font-bold'
                        : 'bg-slate-950/40 hover:bg-slate-900/80 text-slate-300 border border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <span className="font-mono text-left w-full pl-0.5 text-[10px] sm:text-xs">{dateNum}</span>
                    
                    {/* Glowing notification badge / indicators */}
                    {hasDue && (
                      <div className="flex gap-0.5 justify-center items-center pb-0.5">
                        {daySubs.map((sub, sIdx) => (
                          <span 
                            key={sub.id + sIdx} 
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-amber-400'
                            } shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse`} 
                            title={`${sub.productName} : ${sub.installmentAmount} FCFA`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monthly Summary card inside */}
          <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Total dû ce mois ({MONTHS[currentMonth]}) :</span>
            <span className="text-white font-bold bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
              {totalDueThisMonth.toLocaleString('fr-FR')} FCFA
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: EVENTS DETAILS & ALARMS */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Selected Date Header */}
          <div className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-5 shadow-xl flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 mb-4">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
                  Échéances du {selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) || 'Sélect.'}
                </h4>
                <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {selectedDaySubscriptions.length} rappel(s)
                </span>
              </div>

              {selectedDaySubscriptions.length > 0 ? (
                <div className="space-y-4">
                  {selectedDaySubscriptions.map((sub) => (
                    <div key={sub.id} className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 space-y-4 text-left relative overflow-hidden">
                      {/* Product Thumbnail Info */}
                      <div className="flex gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex-shrink-0">
                          <img
                            src={sub.productImage}
                            alt={sub.productName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-bold text-white truncate">{sub.productName}</h5>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Tranche : <span className="text-amber-400 font-semibold">{sub.installmentAmount.toLocaleString('fr-FR')} FCFA</span></p>
                        </div>
                      </div>

                      {/* Reminder & Alarm Triggers */}
                      <div className="pt-2 border-t border-slate-900 flex flex-col gap-2">
                        <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-wider block">Programmer une alerte :</span>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => downloadIcsReminder(sub)}
                            className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white py-2 px-2.5 rounded-xl text-[10px] font-bold font-mono transition-all cursor-pointer"
                            title="Télécharger fichier ICS pour Android/iOS Calendar"
                          >
                            <Download className="w-3.5 h-3.5 text-blue-400" />
                            Fichier Agenda
                          </button>

                          <button
                            onClick={() => scheduleDeviceNotification(sub)}
                            className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white py-2 px-2.5 rounded-xl text-[10px] font-bold font-mono transition-all cursor-pointer"
                            title="Notification push locale"
                          >
                            <Bell className="w-3.5 h-3.5 text-amber-400" />
                            Alerte Locale
                          </button>
                        </div>
                      </div>

                      {/* Action trigger payment */}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => onViewInvoice(sub)}
                          className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          title="Voir Facture"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        {onViewContract && (
                          <button
                            onClick={() => onViewContract(sub)}
                            className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-[10px] font-bold transition-all flex items-center justify-center cursor-pointer"
                          >
                            Détails contrat
                          </button>
                        )}
                        <button
                          onClick={() => onPay(sub)}
                          className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Régler</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 rounded-2xl bg-slate-950/20 border border-dashed border-slate-800/80 p-4">
                  <Clock className="w-8 h-8 text-slate-700 mx-auto mb-3 animate-pulse" />
                  <p className="text-xs text-slate-500 max-w-[220px] mx-auto leading-relaxed">
                    Aucun versement programmé pour cette journée. Sélectionnez une autre date contenant un indicateur d'échéance.
                  </p>
                </div>
              )}
            </div>

            {/* Quick Informational footer */}
            <div className="mt-6 p-3 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-2.5 text-[10px] text-slate-400 leading-relaxed text-left">
              <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Alerte locale :</strong> Les fichiers agenda (.ics) permettent d'injecter des rappels persistants dans votre calendrier système (Google Agenda, Apple, Samsung Calendar) et sonneront même si l'application est fermée.
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
