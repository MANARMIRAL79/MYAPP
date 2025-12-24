
import React, { useState, useEffect } from 'react';
import { User, Student, AppNotification, Assignment, ScheduleEntry, Classroom, Evaluation, Message } from '../types';
import {
  TrendingUp, UserCircle, MessageSquare, Video, Send, CheckCircle, QrCode, BrainCircuit, Sparkles, BookOpen, Check, AlertCircle, Users, MapPin, Calendar, CalendarDays, Award
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import VideoCallModal from '../components/VideoCallModal';
import AITutor from '../components/AITutor';
import WeeklySchedule from '../components/WeeklySchedule';

interface ParentDashboardProps {
  user: User;
  studentId: string;
  addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  chatTrigger?: { studentId?: string, timestamp: number } | null;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ user, studentId, addNotification, chatTrigger }) => {
  const [activeTab, setActiveTab] = useState<'progress' | 'assignments' | 'ai_tutor' | 'chat' | 'schedule' | 'id_card' | 'attendance' | 'memorization'>('progress');
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [student, setStudent] = useState<Student | null>(null);

  // States for shared data
  const [globalSchedule, setGlobalSchedule] = useState<ScheduleEntry[]>(() => {
    const saved = localStorage.getItem('edura_global_schedule');
    return saved ? JSON.parse(saved) : [];
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('edura_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [classes, setClasses] = useState<Classroom[]>(() => {
    const saved = localStorage.getItem('edura_classes');
    return saved ? JSON.parse(saved) : [];
  });

  const [attendance, setAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>(() => {
    const saved = localStorage.getItem('edura_attendance');
    return saved ? JSON.parse(saved) : {};
  });

  const [evaluations, setEvaluations] = useState<Record<string, Evaluation>>(() => {
    const saved = localStorage.getItem('edura_evaluations');
    return saved ? JSON.parse(saved) : {};
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('edura_assignments');
    return saved ? JSON.parse(saved) : [];
  });

  const [memorizationDetails, setMemorizationDetails] = useState<Record<string, { juz: number, surah: string }>>(() => {
    const saved = localStorage.getItem('edura_memorization_details');
    return saved ? JSON.parse(saved) : {};
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('edura_messages');
    return saved ? JSON.parse(saved) : [];
  });
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => { localStorage.setItem('edura_messages', JSON.stringify(messages)); }, [messages]);

  // Listen for assignment updates
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('edura_assignments');
      if (saved) setAssignments(JSON.parse(saved));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Listen for message updates
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('edura_messages');
      if (saved) setMessages(JSON.parse(saved));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Listen for memorization updates
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('edura_memorization_details');
      if (saved) setMemorizationDetails(JSON.parse(saved));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('edura_students');
    if (saved && studentId) {
      const allStudents: Student[] = JSON.parse(saved);
      const found = allStudents.find(s => s.id === studentId);
      if (found) setStudent(found);
    }
  }, [studentId]);



  // Handle chatTrigger prop
  useEffect(() => {
    if (chatTrigger) {
      setActiveTab('chat');
    }
  }, [chatTrigger]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !student) return;

    const msg: Message = {
      id: 'msg-' + Date.now(),
      senderId: student.parentId, // استخدام parentId الثابت بدلاً من user.id
      receiverId: student.responsibleTeacherId, // Send to teacher
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false
    };

    setMessages([...messages, msg]);
    setNewMessage('');

    // Simulate Notification to Teacher
    addNotification({
      title: `رسالة جديدة من ولي أمر ${student.name}`,
      body: msg.content,
      type: 'msg',
      metadata: {
        studentId: student.id,
        type: 'chat'
      }
    });
  };

  if (!student) return <div className="p-20 text-center"><p className="font-black text-gray-400 animate-pulse">جاري التحميل...</p></div>;

  // Filter schedule for student's classroom
  const formattedSchedule = globalSchedule
    .filter(entry => entry.classId === student.classId)
    .map(entry => ({
      ...entry,
      teacher: users.find(u => u.id === entry.teacherId)?.name || 'غير محدد',
      room: classes.find(c => c.id === entry.classId)?.className || 'غير محدد'
    }));

  return (
    <div className="p-4 space-y-6 pb-24 relative animate-in fade-in">
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#F5A623]/100 text-white px-6 py-3 rounded-full shadow-2xl z-[300] flex items-center gap-3 animate-in slide-in-from-bottom-10">
          <span className="font-black text-[10px]">{showToast}</span>
        </div>
      )}

      {/* Profile Header (Preserved) */}
      <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-[#F5A623] rounded-2xl flex items-center justify-center text-white shadow-lg"><UserCircle size={40} /></div>
          <div className="flex-1">
            <h1 className="text-xl font-black text-gray-900 leading-tight">{student.name}</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase">{student.gradeLevel} • {student.status === 'ACTIVE' ? 'نشط ✅' : 'موقف ⚠️'}</p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
        {[
          { id: 'progress', label: 'النتائج', icon: <TrendingUp size={18} /> },
          { id: 'memorization', label: 'الحفظ', icon: <Award size={18} /> },
          { id: 'schedule', label: 'الجدول الدراسي', icon: <CalendarDays size={18} /> },
          { id: 'assignments', label: 'الواجبات', icon: <BookOpen size={18} /> },
          { id: 'ai_tutor', label: 'المدرب الذكي', icon: <BrainCircuit size={18} /> },
          { id: 'chat', label: 'المراسلة', icon: <MessageSquare size={18} /> },
          { id: 'attendance', label: 'الحضور', icon: <CheckCircle size={18} /> },
          { id: 'id_card', label: 'البطاقة', icon: <QrCode size={18} /> },
        ].map(tab => (
          <button
            key={tab.id} onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black transition-all whitespace-nowrap text-xs ${activeTab === tab.id ? 'bg-[#F5A623] text-white shadow-lg' : 'bg-white text-gray-500 border border-gray-100'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'schedule' && (
        <div className="animate-in fade-in space-y-4">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">جدول الحصص الأسبوعي 📋</h2>
            <p className="text-[10px] text-gray-400 font-bold mt-1">المواعيد معتمدة من قبل الإدارة المركزية</p>
          </div>
          <WeeklySchedule entries={formattedSchedule} isEditable={false} />
        </div>
      )}


      {activeTab === 'chat' && (
        <div className="space-y-4 animate-in fade-in h-[calc(100vh-220px)] flex flex-col">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">التواصل مع المعلم 💬</h2>
            <p className="text-[10px] text-gray-400 font-bold">محادثة مباشرة مع معلم الفصل</p>
          </div>

          <div className="flex-1 bg-white rounded-[2.5rem] border shadow-sm flex flex-col overflow-hidden relative">
            {/* Chat Header */}
            <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F5A623]/20 rounded-full flex items-center justify-center text-[#F5A623] font-black">
                <UserCircle size={24} />
              </div>
              <div>
                <h4 className="font-black text-sm text-gray-900">معلم الفصل</h4>
                <p className="text-[10px] text-gray-500 font-bold">متصل الآن</p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
              {messages
                .filter(m =>
                  // فلترة الرسائل بناءً على الطالب والمعلم (بغض النظر عن user.id الحالي)
                  (m.senderId === student?.parentId && m.receiverId === student?.responsibleTeacherId) ||
                  (m.senderId === student?.responsibleTeacherId && m.receiverId === student?.parentId) ||
                  // دعم الرسائل القديمة التي قد تستخدم user.id
                  (m.senderId === user.id && m.receiverId === student?.responsibleTeacherId) ||
                  (m.senderId === student?.responsibleTeacherId && m.receiverId === user.id)
                )
                .map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderId === user.id || msg.senderId === student?.parentId ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-bold ${msg.senderId === user.id || msg.senderId === student?.parentId
                      ? 'bg-[#F5A623] text-white rounded-tr-none'
                      : 'bg-white border text-gray-700 rounded-tl-none'
                      }`}>
                      {msg.content}
                      <span className={`block text-[8px] mt-1 ${msg.senderId === user.id || msg.senderId === student?.parentId ? 'text-[#F5A623]/30' : 'text-gray-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              {messages.filter(m =>
                (m.senderId === student?.parentId && m.receiverId === student?.responsibleTeacherId) ||
                (m.senderId === student?.responsibleTeacherId && m.receiverId === student?.parentId) ||
                (m.senderId === user.id && m.receiverId === student?.responsibleTeacherId) ||
                (m.senderId === student?.responsibleTeacherId && m.receiverId === user.id)
              ).length === 0 && (
                  <div className="text-center text-gray-300 text-xs font-bold mt-10">ابدأ المحادثة مع المعلم</div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex gap-2">
              <input
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="اكتب رسالتك..."
                className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-[#F5A623]/100"
              />
              <button type="submit" disabled={!newMessage.trim()} className="bg-[#F5A623] text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed">
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">الواجبات المدرسية 📚</h2>
            <p className="text-[10px] text-gray-400 font-bold">متابعة المهام المطلوبة ومواعيد التسليم</p>
          </div>
          <div className="space-y-3">
            {assignments.map(assignment => (
              <div key={assignment.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-black text-gray-900">{assignment.title}</h4>
                    <span className="text-[10px] font-bold text-[#F5A623] bg-[#F5A623]/10 px-2 py-1 rounded-lg mt-1 inline-block">{assignment.subject}</span>
                  </div>
                  <div className="text-center bg-gray-50 px-3 py-1 rounded-xl">
                    <span className="block text-xs font-black text-gray-600">{assignment.dueDate}</span>
                    <span className="text-[8px] font-bold text-gray-400">آخر موعد</span>
                  </div>
                </div>
                {assignment.description && (
                  <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    {assignment.description}
                  </p>
                )}
                <button className="w-full py-3 bg-[#F5A623] text-white rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all">رفع الحل</button>
              </div>
            ))}
            {assignments.length === 0 && (
              <div className="text-center py-10 text-gray-300 font-bold text-xs">لا توجد واجبات حالياً</div>
            )}
          </div>
        </div>
      )}

      {/* Other tabs logic preserved */}
      {activeTab === 'progress' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
            <h3 className="text-sm font-black text-gray-900 mb-4 flex items-center gap-2 text-center">تحليل المهارات التراكمي 🎯</h3>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { subject: 'الحفظ', A: evaluations[studentId]?.memorization ? evaluations[studentId].memorization * 20 : 0, color: '#4f46e5' },
                  { subject: 'المراجعة', A: evaluations[studentId]?.revision ? evaluations[studentId].revision * 20 : 0, color: '#06b6d4' },
                  { subject: 'السلوك', A: evaluations[studentId]?.behavior ? evaluations[studentId].behavior * 20 : 0, color: '#8b5cf6' },
                  { subject: 'المشاركة', A: 75, color: '#10b981' },
                  { subject: 'الواجبات', A: 90, color: '#f59e0b' }
                ]} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="A" radius={[10, 10, 10, 10]} barSize={30}>
                    {
                      [
                        { subject: 'الحفظ', color: '#4f46e5' },
                        { subject: 'المراجعة', color: '#06b6d4' },
                        { subject: 'السلوك', color: '#8b5cf6' },
                        { subject: 'المشاركة', color: '#10b981' },
                        { subject: 'الواجبات', color: '#f59e0b' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))
                    }
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'memorization' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
            <h3 className="text-sm font-black text-gray-900 mb-6 flex items-center gap-2"><Award size={18} className="text-[#F5A623]" /> تقدم الحفظ</h3>
            {(() => {
              const details = memorizationDetails[studentId] || { juz: 0, surah: 'لم يبدأ بعد' };
              const percentage = Math.round((details.juz / 30) * 100);
              return (
                <div className="space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">الجزء الحالي</p>
                      <h4 className="text-2xl font-black text-gray-900">{details.juz} <span className="text-xs text-gray-400">من 30</span></h4>
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">آخر سورة</p>
                      <h4 className="text-lg font-black text-[#F5A623]">{details.surah}</h4>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black">
                      <span className="text-gray-500">نسبة الإنجاز</span>
                      <span className="text-[#F5A623]">{percentage}%</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F5A623] rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm text-[#F5A623]"><CalendarDays size={16} /></div>
                      <span className="text-[10px] font-bold text-gray-500">آخر تحديث</span>
                    </div>
                    <span className="text-[10px] font-black text-gray-900">{new Date().toLocaleDateString('ar-EG')}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <VideoCallModal partnerName="المعلم" isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} />
    </div >
  );
};

export default ParentDashboard;
