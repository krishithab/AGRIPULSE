import React, { useState, useRef, useEffect } from 'react';
import { getMarketAdvice } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, TrendingUp, ExternalLink, Bot, User, Database, Radio, Sparkles, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const MarketAdvisor: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Namaste! I track live Mandi rates and MSP. Ask me about prices or selling strategies.'
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const textToSend = customQuery || query;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const response = await getMarketAdvice(userMsg.text);
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Connection error. Please try again."
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessageContent = (text: string) => {
    // Regex to find ```json ... ``` blocks
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);

    if (jsonMatch) {
      const jsonString = jsonMatch[1];
      // Get text before and after the block to maintain flow
      const parts = text.split(/```json[\s\S]*?```/);
      const textBefore = parts[0] || '';
      const textAfter = parts[1] || '';

      let tableData: any[] = [];
      try {
        tableData = JSON.parse(jsonString);
        if (!Array.isArray(tableData)) tableData = [];
      } catch (e) {
        // Fallback if JSON parse fails
        return <div className="whitespace-pre-wrap">{text}</div>;
      }

      return (
        <div className="space-y-4">
          {textBefore.trim() && <div className="whitespace-pre-wrap">{textBefore}</div>}
          
          {/* Formatted Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead className="bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
                  <tr>
                    <th className="p-3">Place / Mandi</th>
                    <th className="p-3">Price (₹/Q)</th>
                    <th className="p-3">Trend</th>
                    <th className="p-3">Advice</th>
                    <th className="p-3">Prediction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {tableData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-3 font-medium">
                        <div className="font-bold text-gray-900 dark:text-white">{row.place}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{row.date}</div>
                      </td>
                      <td className="p-3 font-bold text-gray-900 dark:text-white">{row.price}</td>
                      <td className="p-3">
                         <div className={`flex items-center gap-1 font-bold ${
                           row.trend?.toLowerCase().includes('ris') || row.trend?.includes('+') 
                             ? 'text-green-600 dark:text-green-400' 
                             : 'text-amber-600 dark:text-amber-400'
                         }`}>
                           {row.trend?.includes('+') ? <ArrowUpRight size={14} /> : <Minus size={14} />}
                           {row.trend}
                         </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                           row.advice?.toLowerCase().includes('sell') 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }`}>
                          {row.advice}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500 dark:text-gray-400 italic">
                        {row.prediction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {textAfter.trim() && <div className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">{textAfter}</div>}
        </div>
      );
    }

    // Default text render
    return <div className="whitespace-pre-wrap">{text}</div>;
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-slate-950 relative md:rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 px-5 py-4 shadow-sm z-10 flex justify-between items-center border-b border-gray-100 dark:border-gray-800">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="text-green-600" size={20} />
              Market Advisor
            </h2>
            <div className="flex gap-2 mt-1">
              <span className="flex items-center gap-1 text-[9px] font-bold bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded">
                 LIVE API
              </span>
            </div>
          </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 pb-40 scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
            >
              <div
                className={`max-w-[95%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-100 dark:border-gray-700'
                }`}
              >
                {renderMessageContent(msg.text)}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10">
                    <p className="text-[10px] font-bold opacity-60 mb-2 uppercase tracking-wide">Sources</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.map((source, idx) => (
                        <a
                          key={idx}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[10px] bg-black/5 dark:bg-white/10 hover:bg-black/10 px-2 py-1 rounded transition-colors"
                        >
                          <ExternalLink size={10} />
                          <span className="truncate max-w-[100px]">{source.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Floating Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent dark:from-slate-950 dark:via-slate-950 pb-8 md:pb-4">
        <div className="max-w-3xl mx-auto">
          {/* Quick Actions */}
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar mask-gradient justify-center">
            <button 
              onClick={() => handleSend(undefined, "Current Mandi rates for Wheat?")}
              className="flex-shrink-0 text-xs font-semibold bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 hover:scale-105 transition-transform"
            >
              💰 Mandi Rates
            </button>
            <button 
              onClick={() => handleSend(undefined, "Sell now or store?")}
              className="flex-shrink-0 text-xs font-semibold bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 hover:scale-105 transition-transform"
            >
              ⚖️ Sell vs Store
            </button>
            <button 
               onClick={() => handleSend(undefined, "Check MSP")}
               className="flex-shrink-0 text-xs font-semibold bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 hover:scale-105 transition-transform"
            >
              🏛️ MSP Status
            </button>
          </div>

          <form onSubmit={handleSend} className="relative flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded-full shadow-xl border border-gray-100 dark:border-gray-800">
            <input
              type="text"
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 border-0 py-3 px-4 focus:ring-0 outline-none text-sm font-medium"
              placeholder="Ask anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all active:scale-90"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MarketAdvisor;