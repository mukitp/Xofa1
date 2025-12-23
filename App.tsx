
import React, { useState, useRef, useEffect } from 'react';
import { Message, Role, PERSONAS, Persona } from './types';
import { geminiService } from './services/geminiService';
import ChatMessage from './components/ChatMessage';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('xofa-theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [bgImage, setBgImage] = useState<string | null>(() => {
    return localStorage.getItem('xofa-bg-image');
  });

  const [activePersona, setActivePersona] = useState<Persona>(PERSONAS[0]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: Role.MODEL,
      content: `Hello! I'm Xofa. I'm here to help you.`,
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('xofa-theme', theme);
  }, [theme]);

  useEffect(() => {
    const bgImgEl = document.getElementById('bg-image-layer') as HTMLImageElement;
    if (bgImage) {
      document.body.classList.add('has-custom-bg');
      if (bgImgEl) bgImgEl.src = bgImage;
      try {
        localStorage.setItem('xofa-bg-image', bgImage);
      } catch (e) {
        console.warn("Image too large for storage");
      }
    } else {
      document.body.classList.remove('has-custom-bg');
      if (bgImgEl) bgImgEl.src = '';
      localStorage.removeItem('xofa-bg-image');
    }
  }, [bgImage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      alert("Please select a smaller photo (under 1.5MB) to ensure it works properly.");
      return;
    }

    setIsProcessingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setBgImage(base64);
      setIsProcessingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const resetTheme = () => {
    setBgImage(null);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    const botMessageId = (Date.now() + 1).toString();
    const botMessagePlaceholder: Message = {
      id: botMessageId,
      role: Role.MODEL,
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, botMessagePlaceholder]);

    try {
      const history = messages
        .filter(m => m.id !== 'welcome' && !m.id.startsWith('switch-'))
        .map(m => ({
          role: m.role === Role.USER ? 'user' : 'model',
          parts: [{ text: m.content }]
        }));

      let fullContent = '';
      const stream = geminiService.sendMessageStream(
        userMessage.content, 
        history, 
        activePersona.systemInstruction
      );

      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => 
          prev.map(m => m.id === botMessageId ? { ...m, content: fullContent } : m)
        );
      }
      
      setMessages(prev => 
        prev.map(m => m.id === botMessageId ? { ...m, isStreaming: false } : m)
      );
    } catch (error) {
      console.error(error);
      setMessages(prev => 
        prev.map(m => m.id === botMessageId 
          ? { ...m, content: "Error: Please check your internet or API key.", isStreaming: false } 
          : m
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className={`flex flex-col h-screen overflow-hidden transition-colors duration-300 relative ${bgImage ? 'bg-transparent' : 'bg-[#f0f7ff] dark:bg-navy-950'}`}>
      
      {/* Dynamic Header */}
      <header className={`glass-header px-6 py-4 flex items-center justify-between z-30 transition-all duration-300 border-b ${bgImage ? 'bg-white/40 dark:bg-navy-900/40 border-white/20' : 'bg-white/80 dark:bg-navy-900/80 border-slate-200 dark:border-slate-800'}`}>
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 ${activePersona.color} rounded-xl flex items-center justify-center shadow-lg`}>
            <i className={`fa-solid ${activePersona.icon} text-white`}></i>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight">Xofa AI</h1>
            <button 
              onClick={() => setShowPersonaMenu(!showPersonaMenu)}
              className="flex items-center text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400"
            >
              {activePersona.name} <i className="fa-solid fa-chevron-down ml-1"></i>
            </button>
          </div>
        </div>

        {showPersonaMenu && (
          <div className="absolute top-16 left-6 w-60 bg-white/95 dark:bg-navy-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-2 z-40">
            {PERSONAS.map(p => (
              <button
                key={p.id}
                onClick={() => { setActivePersona(p); setShowPersonaMenu(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${activePersona.id === p.id ? 'bg-blue-50 dark:bg-navy-700' : 'hover:bg-slate-50 dark:hover:bg-navy-700'}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${p.color}`}>
                  <i className={`fa-solid ${p.icon} text-xs`}></i>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-700 dark:text-white">{p.name}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-2">
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isProcessingImage ? 'animate-pulse text-blue-500' : 'text-slate-500 dark:text-slate-300 hover:text-blue-600'}`}
            title="Custom Background"
          >
            <i className={`fa-solid ${isProcessingImage ? 'fa-spinner fa-spin' : 'fa-image'}`}></i>
          </button>

          {bgImage && (
            <button 
              onClick={resetTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all"
              title="Reset Background"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}

          <button onClick={toggleTheme} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-blue-600">
            <i className={`fa-solid ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`}></i>
          </button>
          <button onClick={() => setShowConfirmClear(true)} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-rose-500">
            <i className="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar chat-container" ref={scrollRef}>
        <div className="max-w-3xl mx-auto">
          {messages.map((message) => (
            <ChatMessage 
              key={message.id} 
              message={message} 
              botColor={activePersona.color} 
              botIcon={activePersona.icon}
            />
          ))}
          
          {isTyping && messages[messages.length - 1].content === '' && (
            <div className="flex w-full mb-6 justify-start">
              <div className="flex flex-row items-end">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activePersona.color} text-white mr-2`}>
                  <i className={`fa-solid ${activePersona.icon} text-[10px]`}></i>
                </div>
                <div className="bg-white/80 dark:bg-navy-800/80 backdrop-blur-md rounded-2xl px-5 py-3 flex items-center space-x-2 border border-white/20">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full typing-dot"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full typing-dot"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full typing-dot"></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="h-32"></div>
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 w-full p-6 pointer-events-none">
        <div className="max-w-3xl mx-auto pointer-events-auto">
          <div className={`floating-input-container rounded-3xl shadow-2xl p-2 transition-all duration-300 border ${bgImage ? 'bg-white/40 dark:bg-navy-900/50 border-white/30' : 'bg-white/90 dark:bg-navy-900/90 border-slate-200 dark:border-slate-700'}`}>
            <form onSubmit={handleSend} className="flex items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Message Xofa..."
                disabled={isTyping}
                className="flex-1 bg-transparent border-none py-4 px-5 focus:outline-none text-slate-800 dark:text-white placeholder-slate-500 font-semibold"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className={`w-12 h-12 rounded-2xl ${activePersona.color} text-white flex items-center justify-center shadow-lg disabled:opacity-30`}
              >
                <i className={`fa-solid ${isTyping ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
              </button>
            </form>
          </div>
          <p className={`text-center text-[10px] mt-4 uppercase tracking-[0.3em] font-bold ${bgImage ? 'text-slate-800 dark:text-white drop-shadow-md' : 'text-slate-400 dark:text-slate-500'}`}>
            Created by <span className="text-blue-600 dark:text-blue-400">MUKIT SARKER</span>
          </p>
        </div>
      </div>

      {/* Clear Modal */}
      {showConfirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-navy-800 rounded-[32px] p-8 max-w-sm w-full shadow-2xl text-center border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Clear History?</h3>
            <div className="flex space-x-3">
              <button onClick={() => setShowConfirmClear(false)} className="flex-1 py-4 rounded-2xl bg-slate-100 dark:bg-navy-700 text-slate-600 dark:text-slate-300 font-bold">Cancel</button>
              <button onClick={() => { setMessages([]); setShowConfirmClear(false); }} className="flex-1 py-4 rounded-2xl bg-rose-500 text-white font-bold">Clear</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
