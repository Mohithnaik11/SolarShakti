import React, { useState, useRef, useEffect } from 'react';
import { db } from '@/services/db';
import { askEnergyQuestion } from '@/services/gemini';
import { Send, Bot, User } from 'lucide-react';
import { format, subDays } from 'date-fns';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: 'Hello! I am your Surya-Shakti assistant. Ask me anything about your energy usage, savings, or general solar tips!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Fetch context data
      const thirtyDaysAgo = subDays(new Date(), 30);
      const logs = await db.dailyLogs
        .where('date')
        .aboveOrEqual(format(thirtyDaysAgo, 'yyyy-MM-dd'))
        .toArray();

      const contextData = {
        totalDaysLogged: logs.length,
        totalGenerationLast30Days: logs.reduce((acc, log) => acc + log.generationKwh, 0),
        totalConsumptionLast30Days: logs.reduce((acc, log) => acc + log.consumptionKwh, 0),
        totalSavingsINR: logs.reduce((acc, log) => acc + log.savingsTotal + log.exportTotal, 0),
        mostRecentLog: logs[logs.length - 1] || null
      };

      const responseText = await askEnergyQuestion(userMessage.content, contextData);
      
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Oops! Something went wrong retrieving the answer. Please try again."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'assistant' ? 'bg-yellow-400 text-black' : 'bg-[#222] text-gray-300'}`}>
              {msg.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <div className={`p-4 rounded-2xl max-w-[80%] ${msg.role === 'assistant' ? 'bg-[#121212] border border-[#222] text-white' : 'bg-yellow-400 text-black'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-400 text-black flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 rounded-2xl bg-[#121212] border border-[#222]">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-[#222] bg-[#121212]">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your energy..."
            className="w-full bg-[#0a0a0a] border border-[#333] text-white p-4 pr-12 rounded-xl focus:ring-1 focus:ring-yellow-400 focus:border-yellow-400 transition-all font-mono text-sm"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-yellow-400 hover:text-yellow-300 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
