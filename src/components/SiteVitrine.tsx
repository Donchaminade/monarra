import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, CalendarClock, Globe, ArrowRight, Sparkles, 
  Mail, Phone, MapPin, CheckCircle, Zap, ShieldAlert, Award
} from 'lucide-react';
import { Product } from '../types';

interface SiteVitrineProps {
  products: Product[];
  onAuthClick: (mode: 'login' | 'register') => void;
}

export default function SiteVitrine({ products, onAuthClick }: SiteVitrineProps) {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 3 highlighted products
  const featuredProducts = products.slice(0, 3);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 3000);
  };

  const services = [
    {
      title: "Paiements à Tempérament",
      desc: "Étalez vos règlements de manière flexible (mensuel, hebdomadaire, etc.) en fonction de vos rentrées de fonds réelles.",
      icon: CalendarClock,
      color: "text-amber-400 bg-amber-500/10"
    },
    {
      title: "Assurance YELKOD Incluse",
      desc: "Tous nos équipements sont couverts contre la panne mécanique, le court-circuit électrique et les sinistres accidentels.",
      icon: ShieldCheck,
      color: "text-blue-400 bg-blue-500/10"
    },
    {
      title: "Diaspora Solidaire",
      desc: "Offrez et financez des équipements indispensables pour votre famille au Togo directement depuis l'étranger.",
      icon: Globe,
      color: "text-emerald-400 bg-emerald-500/10"
    }
  ];

  return (
    <div className="w-full text-slate-100 font-sans selection:bg-blue-500/20">
      
      {/* 1. HERO SECTION */}
      <section id="accueil" className="relative pt-16 pb-20 md:py-32 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-[350px] h-[350px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold font-mono tracking-wide uppercase"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            Vente à Tempérament de Nouvelle Génération
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-black font-display text-white tracking-tight leading-[1.1] max-w-3xl mx-auto"
          >
            Équipez-vous aujourd'hui. Payez <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400">à votre rythme</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            Achetez des équipements de qualité supérieure (mobilité, énergie, high-tech) par tranches adaptées. Profitez d'une protection totale d'assurance intégrée signée <strong className="text-white font-semibold">YELKOD</strong>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <button
              onClick={() => onAuthClick('register')}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Créer mon compte
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('services');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold rounded-2xl transition-all text-sm cursor-pointer"
            >
              Découvrir nos services
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. NOS SERVICES / PRODUCTS PREVIEW SECTION */}
      <section id="services" className="py-20 md:py-28 bg-slate-950 border-y border-white/5 relative">
        <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-xs font-bold tracking-wider font-mono text-emerald-400 uppercase">Nos Équipements & Services</h2>
            <h3 className="text-2xl md:text-4xl font-extrabold font-display text-white tracking-tight">
              Une sélection premium pour vos besoins du quotidien
            </h3>
            <p className="text-sm text-slate-400">
              Découvrez un aperçu des produits disponibles à tempérament sur MonArra. Souscrivez facilement en ligne et faites-vous livrer au Togo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProducts.map((prod) => {
              const discountedPrice = prod.price * (1 - prod.discount / 100);
              const weeklyInstallment = Math.round(discountedPrice / 48); // approximation
              
              return (
                <motion.div
                  key={prod.id}
                  whileHover={{ y: -6 }}
                  className="rounded-3xl bg-slate-900/60 border border-slate-800/80 overflow-hidden flex flex-col justify-between h-full group"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-slate-300 font-mono py-1 px-2.5 rounded-full border border-white/10 z-10">
                      {prod.category}
                    </span>
                    {prod.discount > 0 && (
                      <span className="absolute top-4 right-4 bg-emerald-500 text-slate-950 text-[10px] font-extrabold font-mono py-1 px-2.5 rounded-full z-10 shadow-lg">
                        -{prod.discount}%
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-6 text-left">
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-lg text-white group-hover:text-blue-400 transition-colors duration-200">
                        {prod.name}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block uppercase">Dès seulement</span>
                        <span className="text-lg font-black text-emerald-400 font-display">
                          {weeklyInstallment.toLocaleString('fr-FR')} FCFA <span className="text-xs font-normal text-slate-400">/ sem</span>
                        </span>
                      </div>
                      <button
                        onClick={() => onAuthClick('register')}
                        className="p-2.5 rounded-xl bg-blue-600/10 group-hover:bg-blue-600 text-blue-400 group-hover:text-white transition-all border border-blue-500/10 group-hover:border-blue-600 cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <button
              onClick={() => onAuthClick('register')}
              className="px-6 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/30 font-bold transition-all text-sm cursor-pointer inline-flex items-center gap-2"
            >
              Découvrir tous les 30 produits du catalogue
              <ArrowRight className="w-4 h-4 text-blue-400" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. À PROPOS / NOTRE MODÈLE SECTION */}
      <section id="a-propos" className="py-20 md:py-28 relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Text description */}
            <div className="space-y-6 text-left">
              <span className="text-xs font-bold tracking-wider font-mono text-blue-400 uppercase">Le Concept MonArra</span>
              <h2 className="text-3xl md:text-4xl font-extrabold font-display text-white tracking-tight">
                Une alternative éthique et sécurisée au crédit classique
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Le modèle à tempérament de MonArra est une solution locale co-développée avec <strong className="text-slate-200">YELKOD</strong> pour répondre aux défis d'accès aux équipements essentiels au Togo.
              </p>
              
              <div className="space-y-4 pt-4">
                {services.map((item, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80">
                    <div className={`p-3 rounded-xl flex-shrink-0 self-start ${item.color}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-white">{item.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Graphic card / Details */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-900/30 to-slate-900/80 border border-indigo-500/10 p-8 space-y-6 text-left">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <ShieldAlert className="w-48 h-48 text-indigo-400" />
              </div>
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold font-mono uppercase">
                <Award className="w-3.5 h-3.5" />
                Protection Certifiée YELKOD
              </div>

              <h3 className="text-2xl font-black text-white tracking-tight font-display">Garanties incluses d'office :</h3>
              
              <ul className="space-y-4 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Surtension Électrique :</strong> Remplacement ou réparation immédiate en cas de dommage provoqué par des variations de tension sur le réseau électrique togolais.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Panne Matérielle :</strong> Support technique dédié basé à Lomé pour l'entretien régulier des appareils et tricycles électriques.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Indemnisation Diaspora :</strong> Si vous financez pour vos proches, notre assurance garantit que l'équipement reste opérationnel pour eux, vous évitant de payer pour un produit en panne.</span>
                </li>
              </ul>

              <div className="pt-4 flex items-center gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80">
                <Zap className="w-8 h-8 text-amber-400 flex-shrink-0 animate-bounce" />
                <p className="text-[11px] text-slate-400 leading-snug">
                  <strong>Fonctionnement Hors Ligne complet :</strong> Vous pouvez suivre votre carnet d'échéances et soumettre des versements en toute circonstance, même sans internet.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. CONTACT SECTION */}
      <section id="contact" className="py-20 md:py-28 bg-slate-950 border-t border-white/5 relative">
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            
            {/* Info contacts */}
            <div className="space-y-8 text-left self-center">
              <div className="space-y-4">
                <span className="text-xs font-bold tracking-wider font-mono text-emerald-400 uppercase">Contactez-nous</span>
                <h2 className="text-3xl font-extrabold font-display text-white tracking-tight">Une équipe locale à votre écoute</h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Vous avez des questions sur nos produits, le fonctionnement du paiement par tempérament ou l'assurance YELKOD ? Nous sommes disponibles.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-blue-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Téléphone / WhatsApp</span>
                    <span className="text-sm font-bold text-white">+228 90 12 34 56</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-indigo-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">E-mail</span>
                    <span className="text-sm font-bold text-white">contact@monarra.tg</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">Siège Social</span>
                    <span className="text-sm font-bold text-white">Rue des Hydrocarbures, Lomé, Togo</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form contact */}
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 md:p-8 text-left relative overflow-hidden">
              <h3 className="text-lg font-bold text-white mb-6">Envoyer un message</h3>
              
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Nom complet</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Ex: Koffi Jean"
                    className="w-full px-4 py-3 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500/50 focus:outline-none transition-colors text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Adresse e-mail</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="Ex: koffi@gmail.com"
                    className="w-full px-4 py-3 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500/50 focus:outline-none transition-colors text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Votre message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Dites-nous en quoi nous pouvons vous aider..."
                    className="w-full px-4 py-3 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500/50 focus:outline-none transition-colors text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitted ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-emerald-300 animate-bounce" />
                      Message envoyé avec succès !
                    </>
                  ) : (
                    "Envoyer le message"
                  )}
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* Footer minimal */}
      <footer className="py-8 text-center text-xs text-slate-600 border-t border-white/5 font-mono">
        &copy; 2026 MonArra. Tous droits réservés.
      </footer>

    </div>
  );
}
