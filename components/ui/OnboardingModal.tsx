import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { Card } from './Card';
import { X, ChevronRight, Youtube, MessageSquare, Image as ImageIcon, Search, Rocket } from 'lucide-react';

interface OnboardingModalProps {
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Welcome to NexusAI",
      desc: "Your all-in-one platform for content creation dominance. Let's see what you can do.",
      icon: Rocket,
      color: "text-primary"
    },
    {
      title: "YouTube SEO Optimizer",
      desc: "Generate viral titles, optimized descriptions, and high-ranking tags in seconds.",
      icon: Youtube,
      color: "text-red-500"
    },
    {
      title: "AI Creative Assistant",
      desc: "Brainstorm video ideas, write scripts, and plan your content strategy with our advanced AI.",
      icon: MessageSquare,
      color: "text-blue-500"
    },
    {
      title: "Thumbnail Architect",
      desc: "Get data-driven visual concepts and AI-generated previews to boost your CTR.",
      icon: ImageIcon,
      color: "text-purple-500"
    },
    {
      title: "Video Analyzer",
      desc: "Extract metadata, tags, and high-res thumbnails from any YouTube video instantly.",
      icon: Search,
      color: "text-cyan-500"
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-lg"
      >
        <Card className="relative overflow-hidden border-primary/20 shadow-[0_0_50px_-10px_rgba(99,102,241,0.3)] bg-[#0f172a]">
          {/* Background Gradient */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors z-20"
          >
            <X size={20} />
          </button>

          <div className="p-4 pt-10 text-center relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center space-y-6"
              >
                <div className={`w-24 h-24 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center shadow-lg ${steps[step].color} mb-2`}>
                  {React.createElement(steps[step].icon, { size: 48 })}
                </div>
                
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold tracking-tight">{steps[step].title}</h2>
                  <p className="text-slate-400 leading-relaxed max-w-xs mx-auto text-sm">
                    {steps[step].desc}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
            <button 
              onClick={onClose}
              className="text-sm text-slate-500 hover:text-slate-300 transition-colors font-medium px-2"
            >
              Skip Tour
            </button>

            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-primary w-4' : 'bg-slate-700'}`} 
                />
              ))}
            </div>

            <Button onClick={handleNext} size="sm" className="w-28 shadow-lg shadow-primary/20">
              {step === steps.length - 1 ? 'Get Started' : 'Next'}
              {step !== steps.length - 1 && <ChevronRight size={16} className="ml-1" />}
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};