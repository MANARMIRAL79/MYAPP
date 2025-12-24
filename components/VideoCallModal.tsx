
import React, { useEffect, useRef, useState } from 'react';
import { X, Mic, MicOff, Video, VideoOff, PhoneOff, AlertCircle } from 'lucide-react';

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerName: string;
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({ isOpen, onClose, partnerName }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let currentStream: MediaStream | null = null;

    if (isOpen) {
      setError(null);
      
      // Check if mediaDevices is supported (only available in secure contexts)
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("المتصفح أو البيئة الحالية لا تدعم الوصول إلى الكاميرا. يرجى التأكد من استخدام بروتوكول HTTPS أو العمل في بيئة محلية آمنة.");
        return;
      }

      navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: true 
      })
        .then(stream => {
          currentStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Error accessing media devices:", err);
          
          // Map specific errors to user-friendly messages
          if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setError("تم رفض الوصول إلى الكاميرا أو الميكروفون. يرجى تفعيل الصلاحيات من إعدادات المتصفح وإعادة المحاولة.");
          } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            setError("لم يتم العثور على كاميرا أو ميكروفون متصل بالجهاز.");
          } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
            setError("الكاميرا قيد الاستخدام حالياً من قبل تطبيق آخر. يرجى إغلاق التطبيقات الأخرى والمحاولة ثانية.");
          } else {
            setError("عذراً، تعذر الاتصال بالكاميرا في هذا السياق. قد يكون ذلك بسبب قيود الأمان في المتصفح أو المنصة.");
          }
        });
    }

    return () => {
      // Cleanup tracks when modal closes
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-4xl aspect-video bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col items-center justify-center">
        
        {/* Main Content Area */}
        <div className="absolute inset-0 flex items-center justify-center">
          {!error ? (
            <div className="text-center">
              <div className="w-24 h-24 bg-indigo-600 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white shadow-2xl animate-pulse">
                {partnerName.charAt(0)}
              </div>
              <p className="text-white text-xl font-bold">{partnerName}</p>
              <p className="text-gray-400 text-sm mt-2">جاري بدء المكالمة والتحقق من الوسائط...</p>
            </div>
          ) : (
            <div className="text-center p-8 max-w-md animate-in fade-in zoom-in duration-300">
              <div className="bg-red-500/10 p-4 rounded-full w-fit mx-auto mb-4 border border-red-500/20">
                <AlertCircle size={48} className="text-red-500" />
              </div>
              <h3 className="text-white text-lg font-bold mb-2">تنبيه صلاحيات الوصول</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{error}</p>
              <button 
                onClick={onClose}
                className="mt-6 px-8 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-bold transition-all border border-white/10"
              >
                إغلاق النافذة
              </button>
            </div>
          )}
        </div>

        {/* Local Stream PIP */}
        {!error && (
          <div className="absolute bottom-6 right-6 w-48 aspect-video bg-black rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl z-20">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover scale-x-[-1]" 
            />
          </div>
        )}

        {/* Call Controls */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 z-30">
          <button className={`p-4 ${error ? 'opacity-30' : 'bg-gray-800/80'} text-white rounded-full hover:bg-gray-700 transition-all border border-white/5`}>
            <Mic size={24} />
          </button>
          <button 
            onClick={onClose} 
            className="p-5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all hover:scale-110 shadow-xl shadow-red-900/30 active:scale-95"
          >
            <PhoneOff size={32} />
          </button>
          <button className={`p-4 ${error ? 'opacity-30' : 'bg-gray-800/80'} text-white rounded-full hover:bg-gray-700 transition-all border border-white/5`}>
            <Video size={24} />
          </button>
        </div>

        {/* Header Branding */}
        <div className="absolute top-6 left-0 right-0 px-8 flex justify-between items-center z-30">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
            <span className="text-white/60 text-xs font-bold uppercase tracking-widest">مكالمة فيديو مباشرة</span>
          </div>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white transition-colors bg-white/5 rounded-lg">
            <X size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCallModal;
