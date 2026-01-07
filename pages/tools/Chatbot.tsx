import React, { useState, useRef, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { geminiService } from '../../services/geminiService';
import { historyService } from '../../services/historyService';
import { ChatMessage, ToolType } from '../../types';
import { Send, Bot, User, Trash2, History, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Typing Effect Component
const TypingEffect = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let index = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index === text.length) {
        clearInterval(intervalId);
        if (onComplete) onComplete();
      }
    }, 15); // Speed of typing

    return () => clearInterval(intervalId);
  }, [text]);

  return <div className="whitespace-pre-wrap text-sm leading-relaxed">{displayedText}</div>;
};

export const Chatbot: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = historyService.getItems(ToolType.CHATBOT);
    if (saved.length > 0) {
      // Reconstruct last session from history (simplified for demo)
      return saved[0].data as ChatMessage[];
    }
    return [{ id: '1', role: 'model', content: "Hello! I'm your NexusAI creative assistant. How can I help you optimize your content today?", timestamp: Date.now() }];
  });
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Save to history whenever messages update
  useEffect(() => {
    if (messages.length > 1) {
       historyService.saveItem(ToolType.CHATBOT, "Chat Session " + new Date().toLocaleTimeString(), messages);
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await geminiService.chat(messages, userMsg.content);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ id: Date.now().toString(), role: 'model', content: "Chat cleared. How can I help you now?", timestamp: Date.now() }]);
    historyService.clearHistory(ToolType.CHATBOT);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-2">
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="hover:bg-white/10">
          <ArrowLeft size={20} className="mr-2" /> Back
        </Button>
      </div>

      <div className="flex justify-between items-center mb-4">
        <div>
           <h1 className="text-2xl font-bold">Creative Assistant</h1>
           <p className="text-slate-400 text-sm">Powered by Gemini 3 Flash</p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearChat} className="text-red-400 hover:text-red-300">
           <Trash2 size={16} className="mr-2"/> Clear
        </Button>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden p-0 border-primary/10 relative">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-950/30">
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary' : 'bg-secondary'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                
                <div className={`max-w-[85%] md:max-w-[80%] p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-primary/20 text-white rounded-tr-none' 
                    : 'bg-white/5 text-slate-200 rounded-tl-none border border-white/5'
                }`}>
                  {msg.role === 'model' && index === messages.length - 1 && !isLoading ? (
                    <TypingEffect text={msg.content} />
                  ) : (
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
               <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <Bot size={16} />
               </div>
               <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-2 items-center">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200" />
               </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-slate-900 border-t border-white/5">
          <form onSubmit={handleSend} className="flex gap-2 relative">
             <input
               type="text"
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Ask anything..."
               className="flex-1 bg-slate-950 border border-slate-700 rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-1 focus:ring-primary text-sm text-white"
             />
             <button 
               type="submit" 
               disabled={!input.trim() || isLoading}
               className="absolute right-2 top-2 p-1.5 bg-primary text-white rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               <Send size={18} />
             </button>
          </form>
        </div>
      </Card>
    </div>
  );
};