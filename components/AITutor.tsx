
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Sparkles, Loader2, BrainCircuit, User } from 'lucide-react';

const AITutor: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'أهلاً بك! أنا مساعدك التعليمي الذكي. كيف يمكنني مساعدتك في دعم رحلة ابنك الدراسية اليوم؟' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `أنت مساعد تعليمي خبير في نظام إدورا. ساعد ولي الأمر في الإجابة على استفساراته حول تدريس ابنه أو التعامل مع مستواه الدراسي. الطلب: ${userMsg}`,
      });
      
      setMessages(prev => [...prev, { role: 'ai', text: response.text || 'عذراً، لم أستطع فهم الطلب بشكل كامل.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', text: 'حدث خطأ في الاتصال بالمساعد الذكي.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-[2.5rem] border shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-6 bg-indigo-600 text-white flex items-center gap-3">
        <div className="p-2 bg-white/20 rounded-xl">
          <BrainCircuit size={24} />
        </div>
        <div>
          <h3 className="font-black">المساعد التعليمي الذكي</h3>
          <p className="text-[10px] text-indigo-100 font-bold uppercase">Powered by Gemini AI</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                <Sparkles size={16} />
              </div>
            )}
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-100' 
                : 'bg-white border border-gray-100 text-gray-700 rounded-tl-none shadow-sm'
            }`}>
              {msg.text}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
                <User size={16} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 bg-gray-100 rounded-lg shrink-0"></div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl w-24">
              <Loader2 className="animate-spin text-indigo-400" size={16} />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-white">
        <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل عن كيفية تحسين مستوى ابنك..."
            className="flex-1 bg-transparent px-4 py-2 focus:outline-none text-sm font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-indigo-600 text-white p-3 rounded-xl hover:scale-105 transition-transform disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AITutor;
