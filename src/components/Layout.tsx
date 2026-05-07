import React from 'react';
import { Sun, BarChart3, MessageSquare } from "lucide-react";

export function Layout({ 
  children, 
  activeTab, 
  setActiveTab 
}: { 
  children: React.ReactNode;
  activeTab: 'dashboard' | 'report' | 'chatbot';
  setActiveTab: (tab: 'dashboard' | 'report' | 'chatbot') => void;
}) {
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-[#0a0a0a] border-x border-[#2a2a2a] relative">
      <header className="p-4 border-b border-[#2a2a2a] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-400 rounded-sm flex items-center justify-center">
            <Sun className="w-5 h-5 text-black" />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight uppercase tracking-wide">Surya-Shakti</h1>
            <p className="text-xs text-yellow-400 font-mono tracking-widest uppercase">Solar Monitor</p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      <nav className="absolute bottom-0 left-0 right-0 bg-[#121212] border-t border-[#2a2a2a] flex">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-yellow-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Sun className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Dashboard</span>
        </button>
        <button 
          onClick={() => setActiveTab('report')}
          className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeTab === 'report' ? 'text-yellow-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <BarChart3 className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Reports</span>
        </button>
        <button 
          onClick={() => setActiveTab('chatbot')}
          className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeTab === 'chatbot' ? 'text-yellow-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <MessageSquare className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Assistant</span>
        </button>
      </nav>
    </div>
  );
}
