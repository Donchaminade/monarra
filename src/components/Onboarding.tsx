import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, CalendarClock, FileCheck, Globe, WifiOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { ONBOARDING_SLIDES } from '../data';

interface OnboardingProps {
  onFinish: () => void;
}

const iconMap: Record<string, any> = {
  ShieldCheck: ShieldCheck,
  CalendarClock: CalendarClock,
  FileCheck: FileCheck,
  Globe: Globe,
  WifiOff: WifiOff,
};

export default function Onboarding({ onFinish }: OnboardingProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < ONBOARDING_SLIDES.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onFinish();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const slide = ONBOARDING_SLIDES[currentSlide];
  const IconComponent = iconMap[slide.icon] || ShieldCheck;

  return (
    <div id="onboarding-container" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 px-4">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-60 h-60 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      {/* Main Card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl glass-card p-8 flex flex-col items-center text-center shadow-2xl">
        
        {/* Skip button */}
        <button
          id="skip-onboarding-btn"
          onClick={onFinish}
          className="absolute top-4 right-6 text-sm text-slate-400 hover:text-white transition-colors duration-200"
        >
          Passer
        </button>

        {/* Slide Counter */}
        <div className="text-xs font-mono text-slate-500 tracking-wider mb-8">
          {currentSlide + 1} / {ONBOARDING_SLIDES.length}
        </div>

        {/* Animated Icon and Slide Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="flex flex-col items-center w-full"
          >
            {/* Logo Icon Sphere */}
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${slide.color} flex items-center justify-center shadow-lg shadow-blue-500/10 mb-8 relative group`}>
              <div className="absolute inset-0 rounded-full bg-white/10 blur-md group-hover:blur-lg transition-all" />
              <IconComponent className="w-11 h-11 text-white relative z-10" />
            </div>

            {/* Slide Title */}
            <h2 className="text-2xl font-bold font-display tracking-tight text-white mb-4">
              {slide.title}
            </h2>

            {/* Slide Description */}
            <p className="text-slate-300 leading-relaxed text-sm mb-8 px-2">
              {slide.description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="flex gap-2.5 mb-8">
          {ONBOARDING_SLIDES.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'w-6 bg-blue-500' : 'w-2 bg-slate-700'
              }`}
              aria-label={`Slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Actions Buttons */}
        <div className="flex justify-between items-center w-full gap-4 mt-auto">
          {currentSlide > 0 ? (
            <button
              id="prev-slide-btn"
              onClick={handlePrev}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 transition-all text-sm font-medium w-1/3"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </button>
          ) : (
            <div className="w-1/3" />
          )}

          <button
            id="next-slide-btn"
            onClick={handleNext}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm transition-all shadow-lg ${
              currentSlide === ONBOARDING_SLIDES.length - 1
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 w-2/3'
                : 'bg-slate-800 hover:bg-slate-700 text-white w-2/3'
            }`}
          >
            {currentSlide === ONBOARDING_SLIDES.length - 1 ? 'Commencer' : 'Suivant'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
