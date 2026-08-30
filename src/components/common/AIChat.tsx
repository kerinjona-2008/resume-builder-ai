import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, HelpCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { aiService } from '../../services/ai/aiService';
import { supabase } from '../../lib/supabaseClient';
import { ConversationMessage } from '../../types';

export const AIChat: React.FC = () => {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMocked, setIsMocked] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const SUGGESTED_PROMPTS = [
    "Why am I only an 80% match?",
    "What skills am I missing?",
    "How can I improve my resume?",
    "Which jobs should I apply for?",
  ];

  // Load chat history
  useEffect(() => {
    if (!isOpen) return;

    const loadHistory = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('ai_conversations')
            .select('messages')
            .eq('user_id', user.id)
            .maybeSingle();

          if (data && data.messages) {
            setMessages(data.messages as ConversationMessage[]);
            return;
          }
        } catch (e) {
          console.warn('Could not load conversation history from database, falling back to local:', e);
        }
      }
      
      // Fallback: LocalStorage
      const local = localStorage.getItem('recruitai_chat');
      if (local) {
        setMessages(JSON.parse(local));
      } else {
        // Welcome message
        setMessages([
          {
            role: 'assistant',
            content: `Hello ${profile?.name || 'there'}! I am RecruitAI, your career matching intelligence. Ask me about your CV, skill gaps, job recommendations, or interview prep advice!`
          }
        ]);
      }
    };

    loadHistory();
  }, [isOpen, user, profile]);

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const saveMessages = async (newMessages: ConversationMessage[]) => {
    setMessages(newMessages);
    localStorage.setItem('recruitai_chat', JSON.stringify(newMessages));

    if (user) {
      try {
        await supabase
          .from('ai_conversations')
          .upsert({
            user_id: user.id,
            messages: newMessages,
            updated_at: new Date().toISOString()
          });
      } catch (e) {
        console.warn('Failed to persist chat in Supabase:', e);
      }
    }
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: ConversationMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const userContext = {
        name: profile?.name || 'User',
        role: profile?.role || 'candidate',
        skills: profile?.skills || [],
        experience_years: profile?.experience_years || 0,
        resume_score: profile?.resume_score || 0
      };

      const response = await aiService.chatWithRecruitAI(updated, userContext);
      setIsMocked(response.isMock ?? false);

      const assistantMessage: ConversationMessage = {
        role: 'assistant',
        content: response.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      await saveMessages([...updated, assistantMessage]);
    } catch (e) {
      console.error('Chat AI failure:', e);
      const errorMessage: ConversationMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again in a moment.'
      };
      setMessages([...updated, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    const defaultMsg = [
      {
        role: 'assistant',
        content: `Hello ${profile?.name || 'there'}! I am RecruitAI, your career matching intelligence. Ask me about your CV, skill gaps, job recommendations, or interview prep advice!`
      } as ConversationMessage
    ];
    await saveMessages(defaultMsg);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[380px] h-[520px] max-w-[calc(100vw-2rem)] bg-surface border border-outline-variant rounded-2xl shadow-xl flex flex-col mb-4 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          
          {/* Header */}
          <div className="px-lg py-md bg-primary text-primary-on flex items-center justify-between border-b border-primary/20">
            <div className="flex items-center gap-2">
              <Bot size={20} className="text-primary-fixed-dim" />
              <div>
                <h3 className="font-bold text-sm tracking-tight">RecruitAI Assistant</h3>
                <span className="text-[10px] text-primary-fixed-dim font-medium">Always online</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={clearChat}
                className="p-1 hover:bg-white/10 rounded transition-colors text-primary-fixed-dim hover:text-white"
                title="Clear conversation"
              >
                <Trash2 size={16} />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded transition-colors text-primary-fixed-dim hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-md space-y-4 bg-surface-low">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-2.5 max-w-[85%] ${
                  msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {msg.role !== 'user' && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <Bot size={16} />
                  </div>
                )}
                
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl text-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-on rounded-tr-none'
                      : 'bg-surface border border-outline-variant text-charcoal rounded-tl-none shadow-sm'
                  }`}>
                    {/* Render Markdown-like lists & bold simply */}
                    <div className="whitespace-pre-line leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                  {msg.timestamp && (
                    <p className={`text-[9px] text-outline ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="bg-surface border border-outline-variant p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                  <Loader2 size={16} className="animate-spin text-primary" />
                  <span className="text-xs text-secondary">Typing...</span>
                </div>
              </div>
            )}

            {/* Sticky warning on fallback mode */}
            {isMocked && (
              <div className="mx-auto text-center py-1 px-3 bg-amber-500/10 border border-amber-500/20 text-amber-700 text-[10px] rounded-full max-w-[90%]">
                Demo Mode: Displaying mock career insights
              </div>
            )}
            
            <div ref={scrollRef} />
          </div>

          {/* Quick Suggest Buttons */}
          {messages.length <= 1 && (
            <div className="p-3 bg-surface border-t border-outline-variant flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="text-[11px] px-2.5 py-1 bg-surface-low border border-outline-variant hover:border-primary hover:bg-primary-fixed/20 hover:text-primary rounded-full transition-all text-secondary"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-surface border-t border-outline-variant flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
              placeholder="Ask me anything..."
              className="flex-1 text-sm bg-surface-low border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none px-3.5 py-2 rounded-xl transition-all"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || loading}
              className="p-2 bg-primary disabled:bg-surface-container text-primary-on disabled:text-outline rounded-xl transition-colors shadow-sm"
            >
              <Send size={18} />
            </button>
          </div>

        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-3 bg-primary hover:bg-primary-container text-primary-on font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 group"
      >
        <MessageSquare size={20} className="group-hover:rotate-6 transition-transform" />
        <span className="text-sm">Ask RecruitAI</span>
      </button>
    </div>
  );
};
