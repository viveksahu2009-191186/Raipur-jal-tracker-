
import React, { useState } from 'react';
import { getSmartAssistantResponse } from '../services/geminiService.ts';

interface AssistantProps {
  context: string;
}

const Assistant: React.FC<AssistantProps> = ({ context }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResponse('');
    const res = await getSmartAssistantResponse(query, context);
    setResponse(res || 'No information available.');
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-blue-700 to-indigo-800 p-8 rounded-[2rem] shadow-2xl text-white relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 16h2v2h-2zm0-6h2v4h-2z"/></svg>
      </div>
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-md border border-white/20">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-black tracking-tight leading-none">Smart Assistant</h3>
          <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mt-1">AI-Powered Support</p>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about your ward..."
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-white/10 placeholder-white/30 transition-all"
            onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
          />
          <button 
            onClick={handleAsk} 
            disabled={loading} 
            className="absolute right-2 top-2 bg-white text-blue-700 p-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <div className="animate-spin h-5 w-5 border-2 border-blue-700 border-t-transparent rounded-full" />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            )}
          </button>
        </div>
        
        {response && (
          <div className="bg-white/10 backdrop-blur-lg p-5 rounded-2xl text-[13px] leading-relaxed border border-white/10 animate-in fade-in zoom-in duration-300">
            <p className="font-medium">{response}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Assistant;
