import React, { useState } from 'react';
import { Product, PaymentFrequency, UserProfile } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Globe, 
  Smartphone, 
  CreditCard, 
  Info, 
  Sparkles, 
  Shield, 
  ShieldCheck, 
  Check, 
  Calendar, 
  BadgePercent, 
  FileText, 
  ShieldAlert, 
  MapPin, 
  Phone, 
  User, 
  ArrowLeft,
  Lock,
  Unlock,
  Camera
} from 'lucide-react';
import ContractSigner from './ContractSigner';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailsPageProps {
  product: Product;
  onBack: () => void;
  userProfile: UserProfile;
  subFrequency: PaymentFrequency;
  setSubFrequency: (freq: PaymentFrequency) => void;
  isDiasporaMode: boolean;
  setIsDiasporaMode: (mode: boolean) => void;
  diasporaName: string;
  setDiasporaName: (name: string) => void;
  diasporaPhone: string;
  setDiasporaPhone: (phone: string) => void;
  diasporaCity: string;
  setDiasporaCity: (city: string) => void;
  contractSignature: string | null;
  setContractSignature: (sig: string | null) => void;
  paymentMethod: 'Visa' | 'Tmoney' | 'Flooz' | 'Carte Bancaire';
  setPaymentMethod: (method: 'Visa' | 'Tmoney' | 'Flooz' | 'Carte Bancaire') => void;
  purchaseStep: number;
  setPurchaseStep: (step: number) => void;
  onConfirmSubscription: () => void;
  calculateBilling: (product: Product, frequency: PaymentFrequency) => {
    productCost: number;
    discountAmount: number;
    insurancePremium: number;
    installmentAmount: number;
    totalInstallments: number;
  };
  onOpenIncomeProof?: () => void;
}

export default function ProductDetailsPage({
  product,
  onBack,
  userProfile,
  subFrequency,
  setSubFrequency,
  isDiasporaMode,
  setIsDiasporaMode,
  diasporaName,
  setDiasporaName,
  diasporaPhone,
  setDiasporaPhone,
  diasporaCity,
  setDiasporaCity,
  contractSignature,
  setContractSignature,
  paymentMethod,
  setPaymentMethod,
  purchaseStep,
  setPurchaseStep,
  onConfirmSubscription,
  calculateBilling,
  onOpenIncomeProof,
}: ProductDetailsPageProps) {
  // Image gallery state
  const productImages = product.images || [product.image];
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  
  // Locked payment plans explanation
  const [lockedFreqClicked, setLockedFreqClicked] = useState<PaymentFrequency | null>(null);

  const billing = calculateBilling(product, subFrequency);

  return (
    <div className="space-y-6 text-slate-300">
      {/* 1. TOP NAVIGATION HEADER */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-all text-xs font-semibold font-mono bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2.5 shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Retour au Catalogue
        </button>
        <span className="text-xs text-slate-500 font-mono hidden sm:inline-block">
          Détails Produit / Réf : {product.id}
        </span>
      </div>

      {/* 2. TWO COLUMN BENTO GRID CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: PRODUCT IMAGES GALLERY & DESCRIPTION (7/12 width) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* A. MAGNIFICENT MULTI-IMAGE GALLERY (Supports up to 5 images) */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
            {/* LARGE ACTIVE IMAGE CONTAINER */}
            <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
              <img
                src={productImages[activeImageIndex]}
                alt={`${product.name} - Vue ${activeImageIndex + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              
              {/* Product Badges on Active Image */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                {product.discount > 0 && (
                  <span className="bg-amber-500 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                    <BadgePercent className="w-4 h-4" />
                    Offre Spéciale -{product.discount}%
                  </span>
                )}
                <span className="bg-blue-600 border border-blue-400/30 text-white text-[10px] font-bold tracking-wider font-mono uppercase px-3 py-1 rounded-full shadow-lg self-start">
                  {product.category}
                </span>
              </div>

              {/* Quick info overlay */}
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-4 flex justify-between items-end">
                <span className="text-[10px] text-slate-400 font-mono bg-slate-900/80 px-2 py-1 rounded-md border border-slate-800">
                  Image {activeImageIndex + 1} de {productImages.length}
                </span>
              </div>
            </div>

            {/* THUMBNAILS GRID (Interactive, Click to change) */}
            {productImages.length > 1 && (
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {productImages.map((imgUrl, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-square rounded-xl overflow-hidden bg-slate-950 border-2 transition-all cursor-pointer ${
                        isActive 
                          ? 'border-blue-500 scale-95 shadow-md shadow-blue-500/10' 
                          : 'border-slate-800 hover:border-slate-700 hover:scale-102'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} Thumbnail ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {isActive && (
                        <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white drop-shadow-md bg-blue-600 rounded-full p-0.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* B. DETAILED SPECS & DESCRIPTION */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-lg text-left">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight leading-snug">
                {product.name}
              </h2>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Price section */}
            <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase">Prix au comptant</span>
                <p className="text-xl font-bold text-white">
                  {(product.price * (1 - product.discount / 100)).toLocaleString()} <span className="text-xs text-slate-400 font-normal">FCFA</span>
                </p>
              </div>
              {product.discount > 0 && (
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Prix d'origine</span>
                  <span className="text-sm text-slate-500 line-through font-medium">
                    {product.price.toLocaleString()} FCFA
                  </span>
                </div>
              )}
            </div>

            {/* Technical specs list */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Fiche Technique</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.specs.map((spec, i) => (
                  <div key={i} className="bg-slate-950/20 border border-slate-800/60 p-3 rounded-xl flex items-center gap-2.5 text-xs text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* C. PREMIUM INTEGRATED INSURANCE BLOCK */}
          <div className="bg-gradient-to-br from-slate-900 via-blue-950/20 to-slate-900 border border-blue-500/20 rounded-3xl p-6 text-left space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Couverture d'Assurance Tous Risques Incluse</h4>
                <p className="text-[10px] text-slate-400">Inclus d'office pour toute la durée de remboursement de votre abonnement</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-white block">🔌 Surtensions</span>
                <span className="text-[10px] text-slate-400 block leading-tight">Idéal face aux coupures de courant locales.</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-white block">🔧 Panne Totale</span>
                <span className="text-[10px] text-slate-400 block leading-tight">Remplacement de pièce ou échange de matériel.</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-white block">💥 Casse Accidentelle</span>
                <span className="text-[10px] text-slate-400 block leading-tight">Réparation immédiate sous conditions.</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SUBSCRIPTION CONFIGURATOR & CHECKOUT (5/12 width) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-6 shadow-2xl relative text-left">
          
          {/* STEP PROGRESS TRACKER */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Formulaire d'Échéancier</h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map(step => (
                <div 
                  key={step} 
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    purchaseStep === step 
                      ? 'bg-blue-500 w-6' 
                      : purchaseStep > step 
                      ? 'bg-emerald-500' 
                      : 'bg-slate-800'
                  }`} 
                />
              ))}
            </div>
          </div>

          {/* STEP 1: CONFIGURATION OF INSTALMENTS */}
          {purchaseStep === 1 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">1. Configurer vos Échéances</h4>
                <p className="text-xs text-slate-400">Choisissez la fréquence qui s'accorde au mieux avec vos revenus.</p>
              </div>

              {/* FREQUENCY CARDS GRID */}
              <div className="space-y-2 text-left">
                <label className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-wider">Fréquence de Paiement</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['weekly', 'monthly', 'quarterly', 'annually'] as PaymentFrequency[]).map((freq) => {
                    const isActive = subFrequency === freq;
                    const isLocked = (freq === 'quarterly' || freq === 'annually') && userProfile.incomeProofStatus !== 'verified';
                    const freqBilling = calculateBilling(product, freq);
                    return (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => {
                          if (isLocked) {
                            setLockedFreqClicked(freq);
                          } else {
                            setSubFrequency(freq);
                            setLockedFreqClicked(null);
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 cursor-pointer relative ${
                          isActive
                            ? 'bg-blue-600/10 border-blue-500 text-white shadow-lg'
                            : isLocked
                            ? 'bg-slate-950/20 border-slate-900 text-slate-550 opacity-60'
                            : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        {isLocked && (
                          <div className="absolute top-2 right-2 p-1 bg-slate-950/80 rounded-lg text-slate-500">
                            <Lock className="w-3 h-3" />
                          </div>
                        )}
                        <span className="text-xs font-bold capitalize flex items-center gap-1">
                          {freq === 'weekly' ? 'Hebdomadaire' : freq === 'monthly' ? 'Mensuel' : freq === 'quarterly' ? 'Trimestriel' : 'Annuel'}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500 block leading-tight">
                          {freq === 'weekly' ? '52 fois' : freq === 'monthly' ? '12 fois' : freq === 'quarterly' ? '4 fois' : '1 fois'}
                        </span>
                        <span className={`text-xs font-black mt-1 font-mono ${isActive ? 'text-blue-400' : 'text-slate-300'}`}>
                          {freqBilling.installmentAmount.toLocaleString()} F
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* HELP BANNER FOR LOCKED FREQUENCIES */}
                <AnimatePresence>
                  {lockedFreqClicked && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="p-4 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-left space-y-3 mt-3"
                    >
                      <div className="flex gap-2.5 items-start">
                        <div className="p-1.5 rounded-lg bg-blue-500/15 text-blue-400 flex-shrink-0">
                          <Lock className="w-4 h-4" />
                        </div>
                        <div className="flex-1 text-xs">
                          <p className="font-bold text-white">
                            Plan {lockedFreqClicked === 'quarterly' ? 'Trimestriel' : 'Annuel'} réservé 🔒
                          </p>
                          <p className="text-slate-450 text-slate-400 mt-1 leading-relaxed">
                            Pour payer par échéances espacées (trimestrielles ou annuelles), vous devez certifier vos revenus en soumettant un justificatif de solvabilité.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setLockedFreqClicked(null)}
                          className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-white font-semibold cursor-pointer"
                        >
                          Fermer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLockedFreqClicked(null);
                            if (onOpenIncomeProof) onOpenIncomeProof();
                          }}
                          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 px-3 rounded-xl flex items-center gap-1 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Certifier mes revenus
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* DIASPORA TOGGLE */}
              <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Achat Diaspora</p>
                      <p className="text-[9px] text-slate-500">Souscrire pour un proche vivant au Togo</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDiasporaMode}
                      onChange={(e) => setIsDiasporaMode(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white"></div>
                  </label>
                </div>

                {/* Diaspora Recipient fields */}
                {isDiasporaMode && (
                  <div className="space-y-3 pt-3 border-t border-slate-800/60 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">Nom complet du bénéficiaire au Togo</label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="text"
                          required
                          value={diasporaName}
                          onChange={(e) => setDiasporaName(e.target.value)}
                          placeholder="Ex: Ama Kouassi"
                          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 text-white rounded-xl text-xs font-mono focus:border-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">N° de Téléphone</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                          <input
                            type="text"
                            value={diasporaPhone}
                            onChange={(e) => setDiasporaPhone(e.target.value)}
                            placeholder="Ex: +228 91 23 45 67"
                            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 text-white rounded-xl text-[10px] font-mono focus:border-blue-500 outline-none"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">Ville de réception</label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                          <select
                            value={diasporaCity}
                            onChange={(e) => setDiasporaCity(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 text-white rounded-xl text-xs font-mono focus:border-blue-500 outline-none appearance-none"
                          >
                            {['Lomé', 'Atakpamé', 'Kpalimé', 'Kara', 'Sokodé', 'Dapaong'].map(c => (
                              <option key={c} value={c} className="bg-slate-950 text-white">{c}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* BOTTOM PAYMENT CALC RECAP AND CONTINUE BUTTON */}
              <div className="p-4 bg-blue-600/5 border border-blue-500/10 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-2">
                <div>
                  <span className="text-[9px] text-blue-400 font-mono uppercase block">Versement / Période</span>
                  <p className="text-base font-extrabold text-white font-mono">
                    {billing.installmentAmount.toLocaleString()} FCFA
                  </p>
                </div>
                <button
                  onClick={() => setPurchaseStep(2)}
                  disabled={isDiasporaMode && diasporaName.trim().length < 2}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition-all flex items-center justify-center gap-1 shadow-lg shadow-blue-500/15 cursor-pointer"
                >
                  Rédiger le Contrat
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CONTRACT SIGNATURE */}
          {purchaseStep === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white">2. Signature du Contrat</h4>
                  <p className="text-xs text-slate-400">Signez le contrat de vente à tempérament sécurisé.</p>
                </div>
                <button
                  onClick={() => setPurchaseStep(1)}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono hover:underline"
                >
                  <ChevronLeft className="w-3 h-3" /> Retour
                </button>
              </div>

              <div className="border border-slate-800 rounded-2xl p-1 bg-slate-950/40">
                <ContractSigner
                  productName={product.name}
                  price={product.price}
                  frequency={subFrequency}
                  installmentAmount={billing.installmentAmount}
                  installmentsCount={billing.totalInstallments}
                  buyerName={`${userProfile.firstname} ${userProfile.name}`}
                  buyerPhone={userProfile.phone}
                  recipientName={isDiasporaMode ? diasporaName : undefined}
                  onSignComplete={(sig) => {
                    setContractSignature(sig);
                    setPurchaseStep(3);
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 3: INITIAL PAYMENT & CHECKOUT */}
          {purchaseStep === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white">3. Activation & Premier Versement</h4>
                  <p className="text-xs text-slate-400">Réglez le montant d'acompte initial pour valider le contrat.</p>
                </div>
                <button
                  onClick={() => setPurchaseStep(2)}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono hover:underline"
                >
                  <ChevronLeft className="w-3 h-3" /> Retour
                </button>
              </div>

              {/* BILLING BREAKDOWN */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-2.5 font-mono text-xs">
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800/80 pb-2">Facture Initiale</p>
                <div className="flex justify-between">
                  <span className="text-slate-400">Équipement :</span>
                  <span className="text-white font-semibold truncate max-w-[180px]">{product.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Valeur d'achat :</span>
                  <span className="text-white">{product.price.toLocaleString()} F</span>
                </div>
                {product.discount > 0 && (
                  <div className="flex justify-between text-amber-400">
                    <span>Remise MonArra (-{product.discount}%) :</span>
                    <span>-{billing.discountAmount.toLocaleString()} F</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Prime d'assurance (période) :</span>
                  <span className="text-blue-400">+{billing.insurancePremium.toLocaleString()} F</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold">
                  <span className="text-white">Acompte à payer :</span>
                  <span className="text-blue-400">{billing.installmentAmount.toLocaleString()} FCFA</span>
                </div>
              </div>

              {/* PAYMENT OPTION SELECTOR */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-wider">Mode de Paiement local ou international</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Tmoney', label: 'Tmoney (Togo)', color: 'border-amber-500/10 hover:border-amber-500/30' },
                    { id: 'Flooz', label: 'Flooz (Togo)', color: 'border-orange-500/10 hover:border-orange-500/30' },
                    { id: 'Visa', label: 'Carte Visa', color: 'border-blue-500/10 hover:border-blue-500/30' },
                    { id: 'Carte Bancaire', label: 'Mastercard', color: 'border-purple-500/10 hover:border-purple-500/30' }
                  ].map((item) => {
                    const isSel = paymentMethod === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPaymentMethod(item.id as any)}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer ${
                          isSel
                            ? 'bg-blue-600/10 border-blue-500 text-white ring-2 ring-blue-500/20 shadow-md'
                            : `bg-slate-950/40 border-slate-800 text-slate-400 ${item.color}`
                        }`}
                      >
                        <span className="text-[10px] font-mono uppercase font-bold text-slate-300">{item.id}</span>
                        <span className="text-[9px] text-slate-500 font-sans">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* INSTRUCTIONS */}
              <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3.5 flex gap-2.5 text-[11px] text-slate-400 leading-relaxed">
                <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Prêt pour la validation</p>
                  <p className="mt-0.5">
                    {paymentMethod === 'Tmoney' || paymentMethod === 'Flooz'
                      ? "Un push USSD va être émis sur votre téléphone pour valider la transaction mobile money."
                      : "Un portail de validation 3D Secure s'ouvrira pour sécuriser le débit bancaire."}
                  </p>
                </div>
              </div>

              {/* FINAL SUBMIT BUTTON */}
              <button
                onClick={onConfirmSubscription}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-3.5 rounded-xl text-xs transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Confirmer l'Acompte & Activer l'Assurance
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
