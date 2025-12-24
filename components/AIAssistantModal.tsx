
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { X, Sparkles, Send, Copy, Check, Loader2 } from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (text: string) => void;
}

const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, onApply }) => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateContent = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `أنت مساعد إداري في مدرسة. قم بكتابة إعلان مدرسي رسمي بناءً على الموضوع التالي بأسلوب مهني وجذاب باللغة العربية: ${prompt}`,
      });
      setResult(response.text || '');
    } catch (error) {
      console.error("AI Generation failed:", error);
      setResult("عذراً، حدث خطأ أثناء توليد المحتوى. يرجى المحاولة لاحقاً.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-indigo-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Sparkles className="text-amber-300 fill-amber-300" />
            <h3 className="text-xl font-bold">مساعد إدورا الذكي</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">عن ماذا تريد أن يكون الإعلان؟</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="مثلاً: رحلة مدرسية، تفوق الطلاب، عطلة رسمية..."
                className="flex-1 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button 
                onClick={generateContent}
                disabled={loading || !prompt.trim()}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold disabled:opacity-50 flex items-center gap-2 hover:bg-indigo-700 transition-all"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                توليد
              </button>
            </div>
          </div>

          {result && (
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">المحتوى المقترح:</label>
              <div className="bg-gray-50 border rounded-2xl p-6 relative group">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{result}</p>
                <div className="absolute top-4 left-4 flex gap-2">
                  <button onClick={copyToClipboard} className="p-2 bg-white border rounded-lg text-gray-500 hover:text-indigo-600 shadow-sm transition-all">
                    {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
                  </button>
                </div>
              </div>
              <button 
                onClick={() => { onApply(result); onClose(); }}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                استخدام هذا النص في الإعلان
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAssistantModal;
