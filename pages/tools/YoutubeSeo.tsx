import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { geminiService } from '../../services/geminiService';
import { historyService } from '../../services/historyService';
import { SeoResult, ToolType, HistoryItem } from '../../types';
import { Copy, Wand2, History as HistoryIcon, Clock, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const YoutubeSeo: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SeoResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(historyService.getItems(ToolType.YOUTUBE_SEO));
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setLoading(true);
    try {
      const data = await geminiService.generateSeo(topic);
      setResult(data);
      historyService.saveItem(ToolType.YOUTUBE_SEO, topic, data);
      setHistory(historyService.getItems(ToolType.YOUTUBE_SEO));
    } catch (err) {
      console.error(err);
      alert("Failed to generate SEO. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setTopic(item.title);
    setResult(item.data);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="hover:bg-white/10">
          <ArrowLeft size={20} className="mr-2" /> Back
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold gradient-text">YouTube SEO Optimizer</h1>
            <p className="text-slate-400">Generate viral titles, descriptions, and tags in seconds.</p>
          </div>

          <Card>
            <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-4">
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter video topic..." 
                className="flex-1 bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder-slate-500"
              />
              <Button type="submit" isLoading={loading} disabled={!topic.trim()}>
                <Wand2 className="w-4 h-4 mr-2" />
                Generate
              </Button>
            </form>
          </Card>

          <AnimatePresence mode="wait">
          {result && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid gap-6"
            >
              <Card className="border-primary/20">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">Optimized Title</h3>
                    <p className="text-sm text-slate-500">High CTR potential</p>
                  </div>
                  <button onClick={() => copyToClipboard(result.title)} className="text-slate-400 hover:text-white"><Copy size={18} /></button>
                </div>
                <div className="text-xl font-medium text-white">{result.title}</div>
              </Card>

              <Card>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-200">Description</h3>
                  <button onClick={() => copyToClipboard(result.description)} className="text-slate-400 hover:text-white"><Copy size={18} /></button>
                </div>
                <div className="text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-950/30 p-4 rounded-lg border border-white/5 text-sm md:text-base">
                  {result.description}
                </div>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-200">Tags</h3>
                    <button onClick={() => copyToClipboard(result.tags.join(','))} className="text-slate-400 hover:text-white"><Copy size={18} /></button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.tags.map((tag, i) => (
                      <span key={i} className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-sm border border-white/5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </Card>

                <Card>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-200">Hashtags</h3>
                    <button onClick={() => copyToClipboard(result.hashtags.join(' '))} className="text-slate-400 hover:text-white"><Copy size={18} /></button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((tag, i) => (
                      <span key={i} className="text-blue-400 text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </Card>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* History Sidebar - Hidden on mobile, shown on large */}
        <div className="lg:col-span-1 hidden lg:block">
           <Card className="h-full bg-slate-900/50 sticky top-4">
             <div className="flex items-center gap-2 mb-6 text-slate-300">
               <HistoryIcon size={20} />
               <h3 className="font-bold">Recent Searches</h3>
             </div>
             
             <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
               {history.length === 0 ? (
                 <p className="text-sm text-slate-500 text-center py-8">No history yet.</p>
               ) : (
                 history.map((item) => (
                   <div 
                      key={item.id} 
                      onClick={() => loadFromHistory(item)}
                      className="p-3 rounded-lg bg-white/5 hover:bg-primary/10 cursor-pointer transition-colors border border-transparent hover:border-primary/20 group"
                   >
                      <p className="font-medium text-sm text-slate-200 truncate group-hover:text-primary transition-colors">{item.title}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                         <Clock size={10} />
                         {new Date(item.timestamp).toLocaleDateString()}
                      </div>
                   </div>
                 ))
               )}
             </div>
           </Card>
        </div>
        
        {/* Mobile History (Collapsible or just list below) */}
         <div className="lg:hidden">
            <h3 className="font-bold text-slate-400 mb-4">Recent History</h3>
             <div className="flex gap-4 overflow-x-auto pb-4">
                 {history.map((item) => (
                   <div 
                      key={item.id} 
                      onClick={() => loadFromHistory(item)}
                      className="min-w-[200px] p-3 rounded-lg bg-white/5 border border-white/5"
                   >
                      <p className="font-medium text-sm text-slate-200 truncate">{item.title}</p>
                   </div>
                 ))}
             </div>
         </div>
      </div>
    </div>
  );
};