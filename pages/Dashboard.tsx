import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Users, Video, Eye, Youtube, MessageSquare, Image as ImageIcon, ArrowRight, Search, Download } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Background3D } from '../components/ui/Background3D';
import { AuthProvider } from "./context/auth-context";
import { historyService } from '../services/historyService';
import { HistoryItem } from '../types';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const items = historyService.getItems();
    setRecentHistory(items.slice(0, 5));
  }, []);

  const stats = [
    { label: "Videos Optimized", value: "124", icon: Video, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Ideas Generated", value: "892", icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Est. Views Gained", value: "100K+", icon: Eye, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Audience Growth", value: "+12%", icon: Users, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  const tools = [
    {
      label: "YouTube SEO",
      desc: "Generate viral titles & tags",
      icon: Youtube,
      path: "/dashboard/seo",
      gradient: "from-red-500/20 to-orange-500/5"
    },
    {
      label: "AI Chatbot",
      desc: "Script writing assistant",
      icon: MessageSquare,
      path: "/dashboard/chat",
      gradient: "from-blue-500/20 to-cyan-500/5"
    },
    {
      label: "Image Gen",
      desc: "Turn text into visuals",
      icon: ImageIcon,
      path: "/dashboard/image-gen",
      gradient: "from-purple-500/20 to-pink-500/5"
    },

  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="relative min-h-full pb-10">
      <Background3D />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8 relative z-10"
      >
        <motion.div variants={item} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
            <p className="text-slate-400">Here's what's happening with your channel today.</p>
          </div>
          <button
            onClick={() => navigate('/dashboard/settings')}
            className="text-sm px-4 py-2 rounded-full bg-surface border border-white/10 text-slate-300 shadow-sm hover:border-primary/50 transition-colors w-max"
          >
            Current Plan: <span className="text-primary font-bold uppercase ml-1">{user?.plan}</span>
          </button>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="flex items-center gap-4 hover:border-white/10 transition-colors bg-surface/50">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Tools Suite - Engaging Cards */}
        <motion.div variants={item}>
          <h2 className="text-xl font-bold mb-4">Tools Suite</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tools.map((tool, i) => (
              <Link key={i} to={tool.path}>
                <motion.div
                  whileHover={{ y: -5, scale: 1.02 }}
                  className={`relative p-6 rounded-2xl border border-white/10 bg-gradient-to-br ${tool.gradient} backdrop-blur-md overflow-hidden group cursor-pointer h-full`}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center mb-4 text-white">
                    <tool.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold mb-1">{tool.label}</h3>
                  <p className="text-sm text-slate-400">{tool.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div variants={item} className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold">Recent Activity</h2>
            <Card className="min-h-[300px] bg-surface/50">
              {recentHistory.length > 0 ? (
                <div className="space-y-4">
                  {recentHistory.map((h, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 group">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors flex-shrink-0">
                          {h.type === 'youtube_seo' && <Youtube size={18} className="text-red-400" />}
                          {h.type === 'chatbot' && <MessageSquare size={18} className="text-blue-400" />}
                          {h.type === 'thumbnail' && <ImageIcon size={18} className="text-purple-400" />}

                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm md:text-base truncate">{h.title}</p>
                          <p className="text-xs text-slate-500">{new Date(h.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Link to={
                        h.type === 'youtube_seo' ? '/dashboard/seo' :
                          h.type === 'thumbnail' ? '/dashboard/image-gen' :

                            '/dashboard/chat'
                      }>
                        <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded cursor-pointer hover:bg-primary/20">VIEW</span>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <p>No recent activity.</p>
                  <Link to="/dashboard/seo" className="text-primary text-sm mt-2 hover:underline">Start creating now</Link>
                </div>
              )}
            </Card>
          </motion.div>

          <motion.div variants={item} className="space-y-4">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <div className="grid gap-4">
              <Card
                onClick={() => navigate('/dashboard/seo')}
                className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-[0_0_20px_-10px_rgba(99,102,241,0.3)] group hover:-translate-y-1 bg-surface/50"
              >
                <h3 className="font-bold mb-1 group-hover:text-primary transition-colors">New Project</h3>
                <p className="text-sm text-slate-400">Start a new optimization</p>
              </Card>
              <Card
                onClick={() => navigate('/dashboard/chat')}
                className="cursor-pointer hover:border-purple-500/50 transition-all hover:shadow-[0_0_20px_-10px_rgba(168,85,247,0.3)] group hover:-translate-y-1 bg-surface/50"
              >
                <h3 className="font-bold mb-1 group-hover:text-purple-500 transition-colors">Channel Audit</h3>
                <p className="text-sm text-slate-400">Ask AI assistant</p>
              </Card>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};