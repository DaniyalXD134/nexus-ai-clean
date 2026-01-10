import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Zap, Youtube, MessageCircle, BarChart3, Star, Image as ImageIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const Landing: React.FC = () => {
  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">

      {/* Hero Background Animation */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-purple-600/20 rounded-full blur-[120px] animate-blob mix-blend-screen" />
        <div className="absolute top-[20%] right-[-10%] w-[50vw] h-[50vw] bg-indigo-600/20 rounded-full blur-[120px] animate-blob animation-delay-2000 mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] bg-cyan-600/20 rounded-full blur-[120px] animate-blob animation-delay-4000 mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
      </div>

      <nav className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="text-2xl font-bold gradient-text tracking-tighter">NexusAI</div>
        <div className="flex items-center gap-4">
          <Link to="/auth" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Log In</Link>
          <Link to="/auth">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-10 pb-20 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">

          {/* Content */}
          <div className="space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-primary mx-auto lg:mx-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              v2.0 Now Available
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              The <span className="gradient-text">All-in-One</span> AI Platform<br /> for Creators
            </h1>

            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Generate viral YouTube titles, SEO-optimized descriptions, and high-CTR thumbnail concepts in seconds.
              Stop guessing, start growing.
            </p>

            <div className="btn-group pt-4 justify-center lg:justify-start">
              <Link to="/auth">
                <button className="btn-3d primary flex items-center gap-2">
                  Start Creating Free <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
              <button className="btn-3d secondary" onClick={scrollToFeatures}>
                View Tools
              </button>
            </div>

            <div className="pt-8 flex justify-center lg:justify-start gap-8 text-slate-500 grayscale opacity-70 hover:opacity-100 transition-opacity">
              {/* Mock Logos */}
              <div className="font-bold text-xl">ACME Corp</div>
              <div className="font-bold text-xl">Starlight</div>
              <div className="font-bold text-xl">Visionary</div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/20 to-cyan-400/20 rounded-2xl blur-2xl transform rotate-3 scale-105" />
            <img
              src="/hero_woman.png"
              alt="Futuristic Content Creator"
              className="relative rounded-2xl border border-white/10 shadow-2xl w-full object-cover transform transition-transform hover:scale-[1.02] duration-500"
            />
          </div>

        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-24 px-6 bg-slate-950/50 backdrop-blur-lg border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Supercharge Your Workflow</h2>
            <p className="text-slate-400">Everything you need to dominate the algorithm.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Youtube,
                title: "YouTube SEO AI",
                desc: "Generate optimized titles, descriptions, and tags that rank on the first page.",
                color: "text-red-500"
              },
              {
                icon: MessageCircle,
                title: "Smart AI Chat",
                desc: "Brainstorm video ideas and scripts with a specialized creator assistant.",
                color: "text-blue-500"
              },
              {
                icon: ImageIcon,
                title: "Image Gen",
                desc: "Turn textual descriptions into stunning high-quality visual art instantly.",
                color: "text-pink-500"
              }
            ].map((feature, i) => (
              <Card key={i} hoverEffect className="group">
                <div className={`w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${feature.color}`}>
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-slate-400">Choose the plan that fits your growth.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="border-white/5 relative">
              <h3 className="text-xl font-bold mb-2">Starter</h3>
              <div className="text-3xl font-bold mb-6">$0<span className="text-sm font-normal text-slate-400">/mo</span></div>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> 3 SEO Credits/day</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Basic Chat</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Community Support</li>
              </ul>
              <Button variant="secondary" className="w-full">Get Started</Button>
            </Card>

            {/* Pro Plan */}
            <Card className="border-primary/50 relative shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)] transform md:-translate-y-4">
              <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">POPULAR</div>
              <h3 className="text-xl font-bold mb-2 text-primary">Pro Creator</h3>
              <div className="text-3xl font-bold mb-6">$29<span className="text-sm font-normal text-slate-400">/mo</span></div>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Unlimited SEO</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Advanced Chat Model</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Thumbnail Analysis</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Priority Support</li>
              </ul>
              <Button variant="primary" className="w-full">Upgrade Now</Button>
            </Card>

            {/* Agency Plan */}
            <Card className="border-white/5 relative">
              <h3 className="text-xl font-bold mb-2">Agency</h3>
              <div className="text-3xl font-bold mb-6">$99<span className="text-sm font-normal text-slate-400">/mo</span></div>
              <ul className="space-y-3 mb-8 text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> Everything in Pro</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> 5 Team Members</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> API Access</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-primary" /> 1-on-1 Onboarding</li>
              </ul>
              <Button variant="secondary" className="w-full">Contact Sales</Button>
            </Card>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t border-white/5 text-center text-slate-500 text-sm relative z-10 bg-slate-950">
        <p>© 2024 NexusAI Inc. All rights reserved.</p>
      </footer>
    </div>
  );
};