
import React, { useState, useEffect } from 'react';
import { User, Student, AppNotification, Assignment, ScheduleEntry, Classroom, Evaluation, Message } from '../types';
import {
  ClipboardList, Star, PenTool, MessageSquare, LayoutGrid, CheckCircle, Save, Plus, Trash2, Video, Send, BookOpen, X, StarHalf, Users, CalendarDays
} from 'lucide-react';
import WeeklySchedule from '../components/WeeklySchedule';
import VideoCallModal from '../components/VideoCallModal';

interface TeacherDashboardProps {
  user: User;
  addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  chatTrigger?: { studentId?: string, timestamp: number } | null;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, addNotification, chatTrigger }) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'evaluation' | 'assignments' | 'chat' | 'schedule'>('attendance');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // States
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('edura_students');
    return saved ? JSON.parse(saved) : [];
  });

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

  const [memorizationDetails, setMemorizationDetails] = useState<Record<string, { juz: number, surah: string }>>(() => {
    const saved = localStorage.getItem('edura_memorization_details');
    return saved ? JSON.parse(saved) : {};
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('edura_assignments');
    return saved ? JSON.parse(saved) : [];
  });

  const [newAssignment, setNewAssignment] = useState<Partial<Assignment>>({
    title: '', subject: '', dueDate: '', description: ''
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('edura_messages');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  // Sync with localStorage
  useEffect(() => { localStorage.setItem('edura_messages', JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem('edura_assignments', JSON.stringify(assignments)); }, [assignments]);
  useEffect(() => { localStorage.setItem('edura_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('edura_evaluations', JSON.stringify(evaluations)); }, [evaluations]);
  useEffect(() => { localStorage.setItem('edura_memorization_details', JSON.stringify(memorizationDetails)); }, [memorizationDetails]);

  // Handle chatTrigger prop
  useEffect(() => {
    if (chatTrigger) {
      setActiveTab('chat');
      if (chatTrigger.studentId) {
        setSelectedStudentId(chatTrigger.studentId);
      }
    }
  }, [chatTrigger]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleAttendance = (id: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setAttendance(prev => ({ ...prev, [id]: status }));
    triggerToast("تم تحديث حالة الحضور");
  };

  const handleRate = (id: string, type: keyof Evaluation, value: number) => {
    setEvaluations(prev => {
      const current = prev[id] || { studentId: id, memorization: 0, revision: 0, behavior: 0, participation: 0, homework: 0, date: new Date().toISOString() };
      return { ...prev, [id]: { ...current, [type]: value } };
    });
  };

  const handleUpdateMemorization = (id: string, juz: number, surah: string) => {
    setMemorizationDetails(prev => ({ ...prev, [id]: { juz, surah } }));
    // No toast here to avoid spamming while typing
  };

  const markAllAttendance = (status: 'PRESENT' | 'ABSENT') => {
    const newAttendance = { ...attendance };
    students.forEach(s => {
      newAttendance[s.id] = status;
    });
    setAttendance(newAttendance);
    triggerToast(status === 'PRESENT' ? "تم تحضير الجميع" : "تم تغييب الجميع");
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const assignment: Assignment = {
      id: 'asg-' + Date.now(),
      title: newAssignment.title!,
      subject: newAssignment.subject!,
      dueDate: newAssignment.dueDate!,
      description: newAssignment.description,
      status: 'ACTIVE',
      submissions: 0,
      teacherId: user.id,
      classId: 'c1'
    };

    setAssignments([assignment, ...assignments]);
    setNewAssignment({ title: '', subject: '', dueDate: '', description: '' });
    triggerToast("تم نشر الواجب وإرسال الإشعارات 🚀");

    addNotification({
      title: `واجب جديد: ${assignment.subject}`,
      body: `قام ${user.name} بإضافة واجب جديد: ${assignment.title}`,
      type: 'alert'
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedStudentId) return;

    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const msgToParent: Message = {
      id: 'msg-p-' + Date.now(),
      senderId: student.responsibleTeacherId,
      receiverId: student.parentId,
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false
    };

    const msgToStudent: Message = {
      id: 'msg-s-' + Date.now(),
      senderId: student.responsibleTeacherId,
      receiverId: student.id,
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false
    };

    setMessages([...messages, msgToParent, msgToStudent]);
    setNewMessage('');

    addNotification({
      title: `رسالة جديدة من ${user.name}`,
      body: newMessage,
      type: 'msg',
      metadata: {
        studentId: student.id,
        type: 'chat'
      }
    });
  };

  const formattedSchedule = globalSchedule
    .filter(entry => entry.teacherId === user.id)
    .map(entry => ({
      ...entry,
      teacher: users.find(u => u.id === entry.teacherId)?.name || 'أنت',
      room: classes.find(c => c.id === entry.classId)?.className || 'غير محدد'
    }));

  return (
    <div className="p-4 space-y-6 pb-24">
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/95 text-white px-6 py-3 rounded-full shadow-2xl z-[300] text-[10px] font-black flex items-center gap-2 animate-in slide-in-from-bottom-10">
          <CheckCircle size={14} className="text-emerald-400" /> {showToast}
        </div>
      )}

      {/* Navigation Tab Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t px-4 py-3 flex justify-between items-center z-50">
        {[
          { id: 'attendance', label: 'التحضير', icon: <ClipboardList size={22} /> },
          { id: 'evaluation', label: 'التقييم', icon: <Star size={22} /> },
          { id: 'assignments', label: 'الواجبات', icon: <PenTool size={22} /> },
          { id: 'chat', label: 'المراسلة', icon: <MessageSquare size={22} /> },
          { id: 'schedule', label: 'الجدول', icon: <CalendarDays size={22} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab.id ? 'text-[#26A69A] scale-110' : 'text-gray-400 opacity-60'}`}
          >
            <div className={`${activeTab === tab.id ? 'bg-[#26A69A]/10 p-2 rounded-2xl' : ''}`}>{tab.icon}</div>
            <span className="text-[8px] font-black uppercase">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'attendance' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xl font-black text-gray-900">سجل الحضور اليومي 📋</h2>
            <div className="flex gap-2">
              <button onClick={() => markAllAttendance('PRESENT')} className="bg-[#26A69A]/10 text-[#26A69A] px-4 py-2 rounded-2xl text-[10px] font-black">تحضير الجميع</button>
              <button onClick={() => triggerToast("تم الحفظ والمزامنة")} className="bg-[#26A69A] text-white p-3 rounded-2xl shadow-lg active:scale-90 transition-all"><Save size={20} /></button>
            </div>
          </div>
          <div className="space-y-3">
            {students.map(s => (
              <div key={s.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#26A69A]/10 rounded-xl flex items-center justify-center font-black text-[#26A69A]">{s.name.charAt(0)}</div>
                  <h4 className="text-sm font-black text-gray-900">{s.name}</h4>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {['PRESENT', 'ABSENT', 'LATE'].map(status => (
                    <button
                      key={status}
                      onClick={() => handleAttendance(s.id, status as any)}
                      className={`py-3 rounded-2xl text-[10px] font-black transition-all ${attendance[s.id] === status ? 'bg-[#26A69A] text-white shadow-lg' : 'bg-gray-50 text-gray-400'}`}
                    >
                      {status === 'PRESENT' ? 'حاضر' : status === 'ABSENT' ? 'غائب' : 'متأخر'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="space-y-4 animate-in fade-in h-[calc(100vh-180px)] flex flex-col">
          <h2 className="text-xl font-black text-gray-900 px-2">الرسائل والمحادثات 💬</h2>

          {!selectedStudentId ? (
            <div className="space-y-3 overflow-y-auto pb-20">
              {students.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStudentId(s.id)}
                  className="w-full bg-white p-4 rounded-[2rem] border shadow-sm flex items-center gap-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-12 h-12 bg-[#26A69A]/20 rounded-full flex items-center justify-center text-[#26A69A] font-black text-lg">
                    {s.name.charAt(0)}
                  </div>
                  <div className="text-right flex-1">
                    <h4 className="font-black text-gray-900">{s.name}</h4>
                    <p className="text-xs text-gray-400 font-bold">ولي الأمر: {s.parentName}</p>
                  </div>
                  <div className="bg-[#26A69A]/10 p-2 rounded-full text-[#26A69A]">
                    <MessageSquare size={20} />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 bg-white rounded-[2.5rem] border shadow-sm flex flex-col overflow-hidden relative">
              <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button onClick={() => setSelectedStudentId(null)} className="p-2 hover:bg-gray-200 rounded-full">
                    <X size={20} />
                  </button>
                  <div>
                    <h4 className="font-black text-sm text-gray-900">{students.find(s => s.id === selectedStudentId)?.name}</h4>
                    <p className="text-[10px] text-gray-500 font-bold">محادثة الطالب وولي الأمر</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {(() => {
                  const selectedStudent = students.find(s => s.id === selectedStudentId);
                  const filteredMessages = messages.filter(m =>
                    (m.senderId === selectedStudent?.responsibleTeacherId && (m.receiverId === selectedStudent?.parentId || m.receiverId === selectedStudent?.id)) ||
                    ((m.senderId === selectedStudent?.parentId || m.senderId === selectedStudent?.id) && m.receiverId === selectedStudent?.responsibleTeacherId)
                  );

                  if (filteredMessages.length === 0) {
                    return <div className="text-center text-gray-300 text-xs font-bold mt-10">لا توجد رسائل سابقة</div>;
                  }

                  return filteredMessages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.senderId === selectedStudent?.responsibleTeacherId ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-bold ${msg.senderId === selectedStudent?.responsibleTeacherId
                        ? 'bg-[#26A69A] text-white rounded-tr-none'
                        : 'bg-white border text-gray-700 rounded-tl-none'
                        }`}>
                        {msg.content}
                        <span className={`block text-[8px] mt-1 ${msg.senderId === selectedStudent?.responsibleTeacherId ? 'text-white/30' : 'text-gray-400'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex gap-2">
                <input
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="اكتب رسالتك..."
                  className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-[#26A69A]"
                />
                <button type="submit" disabled={!newMessage.trim()} className="bg-[#26A69A] text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed">
                  <Send size={18} />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {activeTab === 'evaluation' && (
        <div className="space-y-4 animate-in fade-in">
          <h2 className="text-xl font-black text-gray-900 px-2">تقييم الأداء والمهارات ⭐</h2>
          <div className="space-y-3">
            {students.map(s => {
              const evalData = evaluations[s.id] || { memorization: 0, revision: 0, behavior: 0, participation: 0, homework: 0 };
              return (
                <div key={s.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm space-y-4">
                  <h4 className="text-sm font-black text-gray-900">{s.name}</h4>

                  {/* Memorization Progress Inputs */}
                  <div className="grid grid-cols-2 gap-3 pb-4 border-b">
                    <div className="space-y-1">
                      <p className="text-[8px] text-gray-400 font-bold uppercase">الجزء الحالي</p>
                      <input
                        type="number" min="1" max="30"
                        value={memorizationDetails[s.id]?.juz || 1}
                        onChange={(e) => handleUpdateMemorization(s.id, parseInt(e.target.value), memorizationDetails[s.id]?.surah || '')}
                        className="w-full bg-gray-50 border-none rounded-xl px-3 py-2 text-[10px] font-black outline-none focus:ring-2 focus:ring-[#26A69A]"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] text-gray-400 font-bold uppercase">آخر سورة</p>
                      <input
                        type="text" placeholder="اسم السورة"
                        value={memorizationDetails[s.id]?.surah || ''}
                        onChange={(e) => handleUpdateMemorization(s.id, memorizationDetails[s.id]?.juz || 1, e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-xl px-3 py-2 text-[10px] font-black outline-none focus:ring-2 focus:ring-[#26A69A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {['memorization', 'revision', 'behavior', 'participation', 'homework'].map((type) => (
                      <div key={type} className="flex items-center justify-between bg-gray-50 p-3 rounded-2xl">
                        <span className="text-[10px] font-bold text-gray-500">
                          {type === 'memorization' ? 'الحفظ' : type === 'revision' ? 'المراجعة' : type === 'behavior' ? 'السلوك' : type === 'participation' ? 'المشاركة' : 'الواجبات'}
                        </span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button key={star} onClick={() => handleRate(s.id, type as any, star)} className={`transition-all ${evalData[type as keyof Evaluation] >= star ? 'text-amber-400' : 'text-gray-200'}`}>
                              <Star size={18} fill={evalData[type as keyof Evaluation] >= star ? "currentColor" : "none"} />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">الواجبات والمهام 📚</h2>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm space-y-4">
            <h3 className="text-sm font-black text-[#26A69A] flex items-center gap-2"><Plus size={18} /> إضافة واجب جديد</h3>
            <form onSubmit={handleAddAssignment} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none focus:ring-2 focus:ring-[#26A69A]"
                  placeholder="عنوان الواجب"
                  value={newAssignment.title}
                  onChange={e => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  required
                />
                <input
                  className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none focus:ring-2 focus:ring-[#26A69A]"
                  placeholder="المادة"
                  value={newAssignment.subject}
                  onChange={e => setNewAssignment({ ...newAssignment, subject: e.target.value })}
                  required
                />
              </div>
              <textarea
                className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none focus:ring-2 focus:ring-[#26A69A] min-h-[80px]"
                placeholder="وصف الواجب..."
                value={newAssignment.description}
                onChange={e => setNewAssignment({ ...newAssignment, description: e.target.value })}
              />
              <div className="flex items-center gap-4">
                <input
                  type="date"
                  className="flex-1 p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none"
                  value={newAssignment.dueDate}
                  onChange={e => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                  required
                />
                <button type="submit" className="flex-1 py-4 bg-[#26A69A] text-white rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all">نشر الواجب</button>
              </div>
            </form>
          </div>
          <div className="space-y-3">
            {assignments.map(assignment => (
              <div key={assignment.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm flex justify-between items-center group">
                <div>
                  <h4 className="text-sm font-black text-gray-900">{assignment.title}</h4>
                  <p className="text-[10px] text-gray-400 font-bold">{assignment.subject} • تسليم: {assignment.dueDate}</p>
                </div>
                <button onClick={() => setAssignments(assignments.filter(a => a.id !== assignment.id))} className="p-2 text-red-400 hover:bg-red-50 rounded-full transition-colors"><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="animate-in fade-in space-y-4">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">جدول حصصي الدراسية 🗓️</h2>
          </div>
          <WeeklySchedule entries={formattedSchedule} isEditable={false} />
        </div>
      )}

      <VideoCallModal partnerName="ولي الأمر" isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} />
    </div >
  );
};

export default TeacherDashboard;
