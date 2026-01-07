import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../../components/ui/Button';
import { historyService } from '../../services/historyService';
import { imageService } from '../../services/imageService';
import { authService } from '../../services/authService'; // Import authService
import { ToolType } from '../../types';
import { Image as ImageIcon, Send, Download, X, Info, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    imageUrl?: string;
}

export const ImageGen: React.FC = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState('Typing...');
    const [showTooltip, setShowTooltip] = useState(false);
    const [largeImage, setLargeImage] = useState<string | null>(null);
    const [galleryImages, setGalleryImages] = useState<any[]>([]); // For gallery view
    const chatBoxRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Load history on mount
    useEffect(() => {
        const loadHistory = async () => {
            const user = authService.getCurrentUser();
            const token = authService.getToken();
            if (user && token) {
                const images = await imageService.getImages(user.id, token);
                setGalleryImages(images);
            }
        };
        loadHistory();
    }, []);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [messages, loading]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const callApi = async (apiUrl: string, prompt: string, prependPersona = false) => {
        if (prependPersona) {
            prompt = "Follow instructions precisely! If the user asks to generate, create or make an image, photo, or picture by describing it, You will reply with '/image' + description. Otherwise, You will respond normally. Avoid additional explanations." + prompt;
        }

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });
            return await response.json();
        } catch (error) {
            console.error(error);
            return { status: 'error', error };
        }
    };

    const saveImageToBackend = async (prompt: string, imageUrl: string) => {
        const user = authService.getCurrentUser();
        const token = authService.getToken();
        console.log('Saving image attempt:', { user: user?.id, hasToken: !!token });

        if (user && token) {
            try {
                const saved = await imageService.saveImage(user.id, token, prompt, imageUrl);
                console.log('Image saved result:', saved);
                if (saved) {
                    setGalleryImages(prev => [saved, ...prev]);
                }
            } catch (e) {
                console.error("Error saving image to backend:", e);
            }
        } else {
            console.error("Cannot save image: Missing user or token", { user, token });
        }
        // Keep local history as backup/sync behavior
        historyService.saveItem(ToolType.THUMBNAIL, prompt, { imageUrl });
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const messageText = input.trim();
        if (!messageText || loading) return;

        // Add user message
        const userMsg: Message = { id: Date.now().toString(), text: messageText, isUser: true };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        const isImageRequest = messageText.startsWith('/image');
        setLoadingText(isImageRequest ? "Generating..." : "Typing...");

        const apiUrl = isImageRequest
            ? 'https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnBYbzJKbE5xakZJaGFRNGRvMEhLY0U0UzZXdUJIX21rRVkwRkQyWWpKNDRXTDdUQUFhMmJ3OEdZQXg0N3JNT3JqOGFTeVpGRWtfVU8wQzRWdUItWlZ0VkxrNHc9PQ=='
            : 'https://backend.buildpicoapps.com/aero/run/llm-api?pk=v1-Z0FBQUFBQnBYbzJKbE5xakZJaGFRNGRvMEhLY0U0UzZXdUJIX21rRVkwRkQyWWpKNDRXTDdUQUFhMmJ3OEdZQXg0N3JNT3JqOGFTeVpGRWtfVU8wQzRWdUItWlZ0VkxrNHc9PQ==';

        try {
            const prependPersona = apiUrl.includes('llm-api');
            const promptToSend = isImageRequest ? messageText.substring(6).trim() : messageText;

            const data = await callApi(apiUrl, promptToSend, prependPersona);

            if (data.status === 'success') {
                if (isImageRequest) {
                    // Direct image response
                    addBotMessage('', data.imageUrl);
                    saveImageToBackend(promptToSend, data.imageUrl);
                } else {
                    // Check if LLM suggests an image
                    if (data.text.trim().toLowerCase().startsWith('/image')) {
                        const imageDescription = data.text.substring(data.text.toLowerCase().indexOf('/image') + 6).trim();
                        setLoadingText("Generating...");
                        const imageData = await callApi('https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnBYbzJKbE5xakZJaGFRNGRvMEhLY0U0UzZXdUJIX21rRVkwRkQyWWpKNDRXTDdUQUFhMmJ3OEdZQXg0N3JNT3JqOGFTeVpGRWtfVU8wQzRWdUItWlZ0VkxrNHc9PQ==', imageDescription, false);

                        if (imageData.status === 'success') {
                            addBotMessage('', imageData.imageUrl);
                            saveImageToBackend(imageDescription, imageData.imageUrl);
                        } else {
                            addBotMessage('An error occurred generating the image.');
                        }
                    } else {
                        // Normal text response
                        addBotMessage(data.text);
                    }
                }
            } else {
                addBotMessage('An error occurred. Please try again.');
            }
        } catch (error) {
            addBotMessage('An error occurred. Please try again.');
        } finally {
            setLoading(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    const addBotMessage = (text: string, imageUrl?: string) => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text,
            isUser: false,
            imageUrl
        }]);
    };

    const downloadImage = (url: string) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated-image.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="h-[calc(100vh-100px)] flex gap-4 max-w-7xl mx-auto p-4 w-full relative">
            {/* Gallery Sidebar */}
            <div className="hidden lg:flex w-64 flex-col gap-2 bg-slate-900/50 rounded-xl p-4 border border-white/5 h-full overflow-hidden">
                <h3 className="font-bold text-slate-300 mb-2 flex items-center gap-2">
                    <ImageIcon size={18} /> Gallery
                </h3>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    {galleryImages.length === 0 && <p className="text-xs text-slate-500">No images yet.</p>}
                    {galleryImages.map((img) => (
                        <div key={img.id} className="relative group cursor-pointer" onClick={() => setLargeImage(img.image_url)}>
                            <img src={img.image_url} alt={img.prompt} className="w-full h-32 object-cover rounded-lg border border-white/5 group-hover:border-primary/50 transition-colors" />
                            <p className="text-[10px] text-slate-400 mt-1 truncate">{img.prompt}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col h-full bg-slate-950 rounded-xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center gap-4 p-4 border-b border-white/5 bg-slate-900/50">
                    <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="hover:bg-white/10 text-white">
                        <ArrowLeft size={20} className="mr-2" /> Back
                    </Button>
                    <h1 className="text-xl font-bold text-white">Chat Assistant</h1>
                </div>

                <div
                    ref={chatBoxRef}
                    className="flex-1 overflow-y-auto p-4 space-y-4"
                >
                    {messages.length === 0 && (
                        <div className="text-center text-gray-500 mt-20">
                            <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>Ask me to generate an image or just chat!</p>
                            <p className="text-xs mt-2">Try: "Generate an eco-punk cyborg"</p>
                        </div>
                    )}

                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${msg.isUser ? 'items-end' : 'items-start'}`}
                        >
                            {msg.text && (
                                <div className={`max-w-[80%] px-4 py-2 rounded-lg break-words ${msg.isUser
                                    ? 'bg-green-600 text-white rounded-tr-none'
                                    : 'bg-gray-700 text-white rounded-tl-none'
                                    }`}>
                                    {msg.text}
                                </div>
                            )}
                            {msg.imageUrl && (
                                <div className="mt-2 relative group max-w-[80%]">
                                    <img
                                        src={msg.imageUrl}
                                        alt="Generated"
                                        className="rounded-xl border-4 border-gray-700 cursor-pointer w-64 h-64 object-cover"
                                        onClick={() => setLargeImage(msg.imageUrl || null)}
                                    />
                                    <button
                                        onClick={() => downloadImage(msg.imageUrl!)}
                                        className="absolute bottom-2 right-2 p-2 bg-gray-800/80 text-yellow-500 rounded hover:bg-black/90 transition"
                                    >
                                        <Download size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {loading && (
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Loader2 className="animate-spin w-4 h-4" />
                            <span>{loadingText}</span>
                        </div>
                    )}
                </div>

                <div className="bg-gray-800 p-4 border-t border-gray-700">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <div className="relative flex-1">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={loading}
                                className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500 disabled:opacity-50"
                                placeholder="Type a message..."
                            />
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setShowTooltip(!showTooltip)}
                                className="bg-gray-700 text-white border border-gray-600 px-3 py-2 rounded-lg hover:bg-gray-600 h-full"
                            >
                                <Info size={20} />
                            </button>
                            {showTooltip && (
                                <div className="absolute bottom-full right-0 mb-2 w-64 bg-gray-700 text-white text-xs p-3 rounded-lg shadow-xl z-20 border border-gray-600">
                                    Simply ask for an image by describing it or type <strong>/image</strong> followed by the description.
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="bg-green-500 text-white font-bold px-6 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            Send
                        </button>
                    </form>
                </div>
            </div>

            {/* Large Image Modal */}
            <AnimatePresence>
                {largeImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                        onClick={() => setLargeImage(null)}
                    >
                        <div className="relative max-w-5xl w-full h-full flex flex-col items-center justify-center" onClick={e => e.stopPropagation()}>
                            <img
                                src={largeImage}
                                alt="Full size"
                                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
                            />

                            <button
                                onClick={() => setLargeImage(null)}
                                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition"
                            >
                                <X size={24} />
                            </button>

                            <button
                                onClick={() => downloadImage(largeImage)}
                                className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full font-bold shadow-lg transition flex items-center gap-2"
                            >
                                <Download size={20} /> Download
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

