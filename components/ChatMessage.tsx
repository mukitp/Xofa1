
import React, { useState } from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
  botColor?: string;
  botIcon?: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  botColor = 'bg-blue-600', 
  botIcon = 'fa-robot'
}) => {
  const [copied, setCopied] = useState(false);
  const isBot = message.role === Role.MODEL;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className={`flex w-full mb-5 ${isBot ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-2`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 mt-auto ${isBot ? 'mr-2' : 'ml-2'}`}>
          <div className={`flex items-center justify-center w-8 h-8 rounded-xl shadow-md ${isBot ? `${botColor} text-white` : 'bg-white dark:bg-slate-700 text-blue-600 border border-blue-100 dark:border-slate-600'}`}>
            <i className={`fa-solid ${isBot ? botIcon : 'fa-user'} text-xs`}></i>
          </div>
        </div>
        
        <div className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}>
          <div className={`group relative px-5 py-3 transition-all duration-300 ${
            isBot 
              ? 'message-bot bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border border-blue-50/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-200' 
              : 'message-user bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg'
          }`}>
            <p className="whitespace-pre-wrap break-words leading-relaxed text-[15px] font-medium">
              {message.content}
              {message.isStreaming && <span className="inline-block w-1.5 h-4 ml-1 bg-white/50 animate-pulse align-middle rounded-full"></span>}
            </p>
            
            {!message.isStreaming && message.content && (
              <button 
                onClick={handleCopy}
                className={`absolute ${isBot ? '-right-9' : '-left-9'} top-1 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-500 hidden md:block`}
                title="Copy"
              >
                <i className={`fa-solid ${copied ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
              </button>
            )}
          </div>
          
          <span className="mt-1 text-[9px] text-slate-400 dark:text-slate-300 font-bold uppercase tracking-wider px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
