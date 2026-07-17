import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, CreditCard, Shield, Clock, PlusCircle, ArrowRight, 
  Coins, Sparkles, AlertCircle, ShoppingBag, ArrowUpRight, CheckCircle2, ChevronRight, ChevronLeft,
  Unlock, Camera
} from 'lucide-react';
import { Subscription, Product, UserProfile } from '../types';
import { 
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip
} from 'recharts';

// Custom Tooltip for the follow-up chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl shadow-2xl font-sans">
        <p className="text-xs font-bold text-white mb-2">{label}</p>
        <div className="space-y-1.5 font-mono text-[11px]">
          {payload.map((entry: any, index: number) => {
            const isPercent = entry.name.includes('%') || entry.name.toLowerCase().includes('taux') || entry.name.toLowerCase().includes('progression');
            return (
              <div key={index} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <span 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}:
                </span>
                <span className="font-extrabold text-white">
                  {isPercent ? `${entry.value}%` : `${entry.value.toLocaleString('fr-FR')} FCFA`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

interface DashboardProps {
  subscriptions: Subscription[];
  userFirstName: string;
  onNavigate: (tab: 'accueil' | 'catalogue' | 'contrats' | 'profil') => void;
  onSelectProduct: (product: Product) => void;
  products: Product[];
  onPayInstallment: (sub: Subscription) => void;
  userProfile: UserProfile;
  onOpenIncomeProof: () => void;
}

export default function Dashboard({ 
  subscriptions, 
  userFirstName, 
  onNavigate, 
  products, 
  onSelectProduct,
  onPayInstallment,
  userProfile,
  onOpenIncomeProof
}: DashboardProps) {
  const [activePromoIndex, setActivePromoIndex] = useState(0);

  // Offers/Promotions for Carousel
  const promos = [
    {
      id: 1,
      title: "Profitez du mode Diaspora !",
      subtitle: "Achetez un équipement pour un proche au Togo.",
      desc: "Nous gérons la livraison à Lomé et installons l'assurance d'office.",
      badge: "Diaspora",
      image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80",
      color: "from-blue-600 to-indigo-800"
    },
    {
      id: 2,
      title: "Garantie Protection Surtension",
      subtitle: "YELKOD couvre vos appareils tous risques.",
      desc: "Inclus gratuitement sur tous vos abonnements à tempérament MonArra.",
      badge: "Assurance",
      image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80",
      color: "from-teal-600 to-emerald-800"
    },
    {
      id: 3,
      title: "Nouveau : Tricycles Électriques",
      subtitle: "La Mule YELKOD est disponible.",
      desc: "Boostez vos activités de commerce de gros avec nos tricycles durables.",
      badge: "Mobilité",
      image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80",
      color: "from-amber-500 to-orange-700"
    }
  ];

  const handleNextPromo = () => {
    setActivePromoIndex((prev) => (prev + 1) % promos.length);
  };

  const handlePrevPromo = () => {
    setActivePromoIndex((prev) => (prev - 1 + promos.length) % promos.length);
  };

  // Compute Statistics
  const activeSubs = subscriptions.filter(s => s.status === 'active' || s.status === 'pending-sync');
  
  let totalAmountPaid = 0;
  let totalAmountRemaining = 0;
  
  subscriptions.forEach(sub => {
    const paidThisSub = sub.paymentsHistory
      .filter(p => p.status === 'success')
      .reduce((sum, p) => sum + p.amount, 0);
    
    totalAmountPaid += paidThisSub;
    
    if (sub.status !== 'completed') {
      const remainingForSub = (sub.price * (1 - (sub.recipientName ? 0 : 0.05))) - paidThisSub; // adjust with simulated discount
      totalAmountRemaining += Math.max(0, remainingForSub);
    }
  });

  const totalGlobalValue = totalAmountPaid + totalAmountRemaining;

  // Recent payment actions combined from history
  const allPayments = subscriptions
    .flatMap(s => s.paymentsHistory.map(p => ({ ...p, productName: s.productName, subId: s.id })))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  // Highlight products
  const featured = products.slice(3, 6);

  // Helper to generate chart data showing the progress of successful payments over total contract value
  const getChartData = () => {
    if (!subscriptions || subscriptions.length === 0) {
      return [];
    }

    // Gather all months involved
    const monthsSet = new Set<string>();
    
    subscriptions.forEach(sub => {
      if (sub.dateCreated) {
        const month = sub.dateCreated.substring(0, 7); // "YYYY-MM"
        monthsSet.add(month);
      }
      sub.paymentsHistory.forEach(p => {
        if (p.date && p.status === 'success') {
          const month = p.date.substring(0, 7);
          monthsSet.add(month);
        }
      });
    });

    // Sort months chronologically
    const sortedMonths = Array.from(monthsSet).sort();

    // If we only have 1 month, let's pad it with the next month to create a proper visual timeline
    if (sortedMonths.length === 1 && sortedMonths[0]) {
      const first = sortedMonths[0];
      const year = parseInt(first.split('-')[0]);
      const month = parseInt(first.split('-')[1]);
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;
      const formattedNext = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
      sortedMonths.push(formattedNext);
    }

    // Accumulate total payments and total contracts up to each month
    return sortedMonths.map(m => {
      let cumContracts = 0;
      let cumPayments = 0;

      subscriptions.forEach(sub => {
        const subMonth = sub.dateCreated ? sub.dateCreated.substring(0, 7) : '';
        if (subMonth && subMonth <= m) {
          cumContracts += sub.price;
        }

        sub.paymentsHistory.forEach(p => {
          const pMonth = p.date ? p.date.substring(0, 7) : '';
          if (pMonth && pMonth <= m && p.status === 'success') {
            cumPayments += p.amount;
          }
        });
      });

      const [year, month] = m.split('-');
      const monthNames = [
        'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 
        'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'
      ];
      const monthIdx = parseInt(month) - 1;
      const monthLabel = `${monthNames[monthIdx] || 'Mois'} ${year.substring(2)}`;

      return {
        name: monthLabel,
        "Paiements effectués": cumPayments,
        "Montant total des contrats": cumContracts,
        "Taux de progression (%)": cumContracts > 0 ? Math.min(100, Math.round((cumPayments / cumContracts) * 100)) : 0,
      };
    });
  };

  const chartData = getChartData();

  // Animation configurations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 120, 
        damping: 18 
      } 
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 text-left"
    >
      {/* 1. GREETING & HEADER */}
      <motion.div 
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-2xl md:text-3xl font-black font-display text-white tracking-tight flex items-center gap-2">
            Salut, {userFirstName} ! 👋
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Ravi de vous revoir. Voici l'état de vos équipements et de vos tranches à régler.
          </p>
        </div>
        
        {/* Quick access balance indicator */}
        <div className="hidden md:flex items-center gap-3 bg-slate-900 border border-slate-800 p-3.5 rounded-2xl">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 font-mono block uppercase">Total versé</span>
            <span className="text-base font-extrabold text-white font-display">
              {totalAmountPaid.toLocaleString('fr-FR')} FCFA
            </span>
          </div>
        </div>
      </motion.div>

      {/* BANNER FOR FLEXIBLE PAYMENTS */}
      {(!userProfile.incomeProofStatus || userProfile.incomeProofStatus === 'none') && (
        <motion.div 
          variants={itemVariants}
          className="p-5 rounded-3xl bg-gradient-to-r from-blue-600/10 via-blue-900/10 to-slate-900/40 border border-blue-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg"
        >
          <div className="flex items-start gap-3 text-left">
            <div className="p-2.5 rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/20 flex-shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2 font-display">
                Débloquez les échéanciers trimestriels et annuels 🔓
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-2xl">
                Prenez en photo votre justificatif de revenus (fiche de paie, relevé bancaire, carte d'opérateur) en moins d'une minute pour débloquer de nouveaux modes de paiement plus flexibles et des tranches de remboursement allégées.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenIncomeProof}
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
          >
            <Camera className="w-4 h-4" />
            Certifier mes revenus
          </button>
        </motion.div>
      )}

      {/* 2. STATS GRID */}
      <motion.div 
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* ENLARGED FINANCES TRACKER (Total paid, remaining, cumulative) */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-4 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-6 relative overflow-hidden shadow-xl"
        >
          {/* Subtle background design accents */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-emerald-400" />
              Bilan Financier Global
            </span>
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-semibold">
              {totalGlobalValue > 0 ? Math.round((totalAmountPaid / totalGlobalValue) * 100) : 0}% Réglé
            </span>
          </div>

          <div className="space-y-2 sm:space-y-3 z-10">
            <span className="text-xs text-slate-500 font-sans block">Montant Total Versé (Remboursement cumulé)</span>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-display tracking-tight">
                {totalAmountPaid.toLocaleString('fr-FR')} <span className="text-xs sm:text-sm md:text-base font-normal text-slate-400">FCFA</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {subscriptions.length} produit{subscriptions.length > 1 ? 's' : ''} souscrit{subscriptions.length > 1 ? 's' : ''}
              </span>
            </div>
            
            {/* Elegant progress bar */}
            <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800/80 overflow-hidden">
              <motion.div 
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${totalGlobalValue > 0 ? Math.round((totalAmountPaid / totalGlobalValue) * 100) : 0}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Breakdown stats / Small pieces of information */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-800/80 z-10">
            <div>
              <span className="text-[9px] text-slate-500 font-sans block">Reste à Régler</span>
              <span className="text-xs md:text-sm font-bold text-amber-400 font-mono block truncate">
                {totalAmountRemaining.toLocaleString('fr-FR')} F
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-sans block">Total Cumulé</span>
              <span className="text-xs md:text-sm font-bold text-slate-300 font-mono block truncate">
                {(totalAmountPaid + totalAmountRemaining).toLocaleString('fr-FR')} F
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-sans block">Progression</span>
              <span className="text-xs md:text-sm font-bold text-emerald-400 font-mono block">
                {totalGlobalValue > 0 ? Math.round((totalAmountPaid / totalGlobalValue) * 100) : 0}%
              </span>
            </div>
          </div>
        </motion.div>

        {/* COMPACT & MOBILE-OPTIMIZED SECONDARY STATS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 sm:gap-4 lg:col-span-1">
          {/* Active contracts remaining to be settled - Reduced dynamically on mobile */}
          <motion.div 
            variants={itemVariants}
            className="rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4 sm:p-5 flex flex-col justify-between space-y-2 sm:space-y-4"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase block">
                Contrats à Régler
              </span>
              <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-white font-display block leading-none">
                {activeSubs.length}
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                {activeSubs.length > 1 ? "actifs restants" : "actif restant"}
              </span>
            </div>
          </motion.div>

          {/* Couverture / Protection */}
          <motion.div 
            variants={itemVariants}
            className="hidden sm:flex rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4 sm:p-5 flex-col justify-between space-y-2 sm:space-y-4"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase block truncate">
                Couverture
              </span>
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Shield className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-emerald-400 font-display block leading-none">
                100%
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block truncate">Garantie active</span>
            </div>
          </motion.div>

          {/* Next payment prompt */}
          <motion.div 
            variants={itemVariants}
            className="hidden sm:flex rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4 sm:p-5 flex-col justify-between space-y-2 sm:space-y-4"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase block truncate">
                Échéance
              </span>
              <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-xs sm:text-sm font-black text-white font-display block leading-none truncate">
                {activeSubs.length > 0 ? "Le 10" : "Aucune"}
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block truncate">
                {activeSubs.length > 0 ? "Prélèvements" : "Sans contrat"}
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* DATA VISUALIZATION CHART CARD */}
      {chartData.length > 0 && (
        <motion.div 
          id="financial-evolution-chart-card" 
          variants={itemVariants}
          className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4 text-left"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-300 font-display flex items-center gap-2">
                Évolution du Remboursement & Courbe de Progression
              </h3>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5">
                Progression du remboursement total des contrats en cours par rapport au montant total cumulé.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-400 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800/60 w-fit">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Total Contrats (FCFA)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Total Versé (FCFA)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Progression (%)</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: -5, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorPayments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgb(16, 185, 129)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="rgb(16, 185, 129)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProgressionCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgb(34, 211, 238)" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="rgb(34, 211, 238)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  dy={8}
                  className="font-mono"
                />
                {/* Left YAxis for money amounts */}
                <YAxis 
                  yAxisId="left"
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${(value / 1000).toLocaleString('fr-FR')}k`}
                  className="font-mono"
                />
                {/* Right YAxis for progress rate percentage */}
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                  domain={[0, 100]}
                  className="font-mono"
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="Paiements effectués" 
                  stroke="rgb(16, 185, 129)" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPayments)" 
                  name="Remboursement cumulé"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="Montant total des contrats" 
                  stroke="rgb(59, 130, 246)" 
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={{ r: 2, stroke: "rgb(59, 130, 246)", strokeWidth: 1, fill: "rgb(15, 23, 42)" }}
                  activeDot={{ r: 4 }}
                  name="Total contrats"
                />
                {/* Progression curve overlay */}
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="Taux de progression (%)" 
                  stroke="rgb(34, 211, 238)" 
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "rgb(34, 211, 238)", strokeWidth: 1.5, fill: "rgb(15, 23, 42)" }}
                  activeDot={{ r: 6 }}
                  name="Taux de remboursement"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* 3. PROMOTIONAL CAROUSEL & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Carousel Banner card */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden relative min-h-[220px] flex flex-col justify-between p-6"
        >
          <div className="absolute inset-0 z-0">
            <img 
              src={promos[activePromoIndex].image} 
              alt={promos[activePromoIndex].title} 
              className="w-full h-full object-cover opacity-20 filter saturate-150 scale-105"
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${promos[activePromoIndex].color} opacity-40 mix-blend-multiply`} />
            <div className="absolute inset-0 bg-slate-950/80" />
          </div>

          <div className="relative z-10 flex flex-col h-full justify-between space-y-8">
            <div className="flex justify-between items-start">
              <span className="bg-white/10 text-white border border-white/10 text-[9px] font-bold font-mono py-1 px-2.5 rounded-full uppercase">
                {promos[activePromoIndex].badge}
              </span>
              <div className="flex gap-1">
                <button 
                  onClick={handlePrevPromo} 
                  className="p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors animate-pulse"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={handleNextPromo} 
                  className="p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors animate-pulse"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <span className="text-[10px] font-mono font-medium text-blue-400 uppercase tracking-wide block">
                {promos[activePromoIndex].subtitle}
              </span>
              <h3 className="text-xl md:text-2xl font-black text-white font-display leading-tight">
                {promos[activePromoIndex].title}
              </h3>
              <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                {promos[activePromoIndex].desc}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions Panel */}
        <motion.div 
          variants={itemVariants}
          id="dashboard-quick-actions" 
          className="rounded-3xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between space-y-6"
        >
          <h3 className="text-sm font-bold text-slate-300 font-display">Actions Rapides</h3>
          
          <div className="grid grid-cols-1 gap-3 flex-1">
            <button
              onClick={() => onNavigate('catalogue')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-blue-600/10 hover:bg-blue-600 border border-blue-500/10 hover:border-blue-600 text-blue-400 hover:text-white transition-all group font-medium text-xs text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 flex-shrink-0" />
                <span>Parcourir le Catalogue</span>
              </div>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('contrats')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all group font-medium text-xs text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <CreditCard className="w-4 h-4 flex-shrink-0" />
                <span>Payer une tranche en cours</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
            </button>

            <button
              onClick={() => onNavigate('profil')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all group font-medium text-xs text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 flex-shrink-0" />
                <span>Gérer mes Informations</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
            </button>

            <button
              onClick={onOpenIncomeProof}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-950 hover:bg-blue-500/10 border border-slate-800 hover:border-blue-500/20 text-slate-300 hover:text-blue-400 transition-all group font-medium text-xs text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {userProfile.incomeProofStatus === 'verified' ? (
                  <Unlock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <Camera className="w-4 h-4 text-blue-400 flex-shrink-0" />
                )}
                <span>
                  {userProfile.incomeProofStatus === 'verified' 
                    ? 'Solvabilité : Certifiée (Score AA)' 
                    : 'Débloquer Échéances Flexibles'}
                </span>
              </div>
              {userProfile.incomeProofStatus === 'verified' ? (
                <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-mono font-bold">Actif</span>
              ) : (
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transform group-hover:translate-x-1 transition-all" />
              )}
            </button>
          </div>
        </motion.div>

      </div>

      {/* 4. RECENT HISTORY & NEW RECOMMENDATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Transactions List */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-300 font-display">Historique des Versements</h3>
            <button
              onClick={() => onNavigate('contrats')}
              className="text-[10px] font-mono text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
            >
              Détail des Contrats &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-800">
            {allPayments.length > 0 ? (
              allPayments.map((p, idx) => (
                <div key={p.id || idx} className="py-3 flex items-center justify-between text-xs gap-4">
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white line-clamp-1">{p.productName}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {new Date(p.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} &bull; {p.method}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-black text-emerald-400 font-display block">
                      +{p.amount.toLocaleString('fr-FR')} <span className="text-[10px]">FCFA</span>
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono uppercase bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">
                      Réglé
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                Aucun versement n'a encore été effectué.
              </div>
            )}
          </div>
        </motion.div>

        {/* Recommendations list */}
        <motion.div 
          variants={itemVariants}
          className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-300 font-display">Sélection pour vous</h3>
          
          <div className="space-y-3">
            {featured.map((prod) => (
              <div 
                key={prod.id} 
                onClick={() => onSelectProduct(prod)}
                className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-800/50 cursor-pointer border border-transparent hover:border-slate-800 transition-all text-left"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0 border border-slate-800">
                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-white truncate">{prod.name}</h4>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium block mt-0.5">
                    {(prod.price * 0.95).toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        </motion.div>

      </div>

    </motion.div>
  );
}
