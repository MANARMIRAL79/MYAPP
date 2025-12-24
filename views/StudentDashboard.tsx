
import React, { useState, useEffect } from 'react';
import { User, Student, AppNotification, Assignment, ScheduleEntry, Classroom, Evaluation, Message } from '../types';
import { TrendingUp, UserCircle, BookOpen, CheckCircle, CalendarDays, Award, MessageSquare, Send } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import WeeklySchedule from '../components/WeeklySchedule';

interface StudentDashboardProps {
    user: User;
    studentId: string;
    addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, studentId, addNotification }) => {
    const [activeTab, setActiveTab] = useState<'progress' | 'assignments' | 'schedule' | 'attendance' | 'chat' | 'memorization'>('progress');
    const [student, setStudent] = useState<Student | null>(null);
    const [newMessage, setNewMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>(() => {
        const saved = localStorage.getItem('edura_messages');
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

    const [attendance, setAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>(() => {
        const saved = localStorage.getItem('edura_attendance');
        return saved ? JSON.parse(saved) : {};
    });

    useEffect(() => {
        const saved = localStorage.getItem('edura_students');
        if (saved && studentId) {
            const allStudents: Student[] = JSON.parse(saved);
            const found = allStudents.find(s => s.id === studentId);
            if (found) setStudent(found);
        }
    }, [studentId]);

    // Sync messages with localStorage
    useEffect(() => {
        const handleStorage = () => {
            const saved = localStorage.getItem('edura_messages');
            if (saved) setMessages(JSON.parse(saved));
            const savedMem = localStorage.getItem('edura_memorization_details');
            if (savedMem) setMemorizationDetails(JSON.parse(savedMem));
        };
        window.addEventListener('storage', handleStorage);
        const interval = setInterval(handleStorage, 2000);
        return () => {
            window.removeEventListener('storage', handleStorage);
            clearInterval(interval);
        };
    }, []);

    if (!student) return <div className="p-20 text-center"><p className="font-black text-gray-400 animate-pulse">جاري التحميل...</p></div>;

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !student) return;

        const msg: Message = {
            id: 'msg-' + Date.now(),
            senderId: student.id,
            receiverId: student.responsibleTeacherId,
            content: newMessage,
            timestamp: new Date().toISOString(),
            read: false
        };

        const updatedMessages = [...messages, msg];
        setMessages(updatedMessages);
        localStorage.setItem('edura_messages', JSON.stringify(updatedMessages));
        setNewMessage('');

        addNotification({
            title: `رسالة جديدة من الطالب ${student.name}`,
            body: msg.content,
            type: 'msg',
            metadata: {
                studentId: student.id,
                type: 'chat'
            }
        });
    };

    const formattedSchedule = globalSchedule
        .filter(entry => entry.classId === student.classId)
        .map(entry => ({
            ...entry,
            teacher: users.find(u => u.id === entry.teacherId)?.name || 'غير محدد',
            room: classes.find(c => c.id === entry.classId)?.className || 'غير محدد'
        }));

    const evalData = evaluations[studentId] || { memorization: 0, revision: 0, behavior: 0, participation: 0, homework: 0 };
    const studentMemorization = memorizationDetails[studentId] || { juz: 0, surah: 'لم يبدأ بعد' };
    const memorizationPercentage = Math.round((studentMemorization.juz / 30) * 100);

    return (
        <div className="p-4 space-y-6 pb-24 animate-in fade-in">
            {/* Profile Header */}
            <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#8B5CF6] rounded-2xl flex items-center justify-center text-white shadow-lg"><UserCircle size={40} /></div>
                    <div className="flex-1">
                        <h1 className="text-xl font-black text-gray-900 leading-tight">{student.name}</h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">{student.gradeLevel} • {classes.find(c => c.id === student.classId)?.className}</p>
                    </div>
                </div>
            </div>

            {/* Tabs Menu */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {[
                    { id: 'progress', label: 'نتائجي', icon: <TrendingUp size={18} /> },
                    { id: 'memorization', label: 'حفظي', icon: <Award size={18} /> },
                    { id: 'schedule', label: 'الجدول', icon: <CalendarDays size={18} /> },
                    { id: 'assignments', label: 'الواجبات', icon: <BookOpen size={18} /> },
                    { id: 'attendance', label: 'حضوري', icon: <CheckCircle size={18} /> },
                    { id: 'chat', label: 'المراسلة', icon: <MessageSquare size={18} /> },
                ].map(tab => (
                    <button
                        key={tab.id} onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black transition-all whitespace-nowrap text-xs ${activeTab === tab.id ? 'bg-[#8B5CF6] text-white shadow-lg' : 'bg-white text-gray-500 border border-gray-100'}`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'progress' && (
                <div className="space-y-4 animate-in fade-in">
                    <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
                        <h3 className="text-sm font-black text-gray-900 mb-4 flex items-center gap-2"><Award size={18} className="text-[#8B5CF6]" /> تقييماتي</h3>
                        <div className="h-[240px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[
                                    { subject: 'الحفظ', A: evalData.memorization * 20, color: '#8B5CF6' },
                                    { subject: 'المراجعة', A: evalData.revision * 20, color: '#06b6d4' },
                                    { subject: 'السلوك', A: evalData.behavior * 20, color: '#10b981' },
                                    { subject: 'المشاركة', A: evalData.participation * 20, color: '#f59e0b' },
                                    { subject: 'الواجبات', A: evalData.homework * 20, color: '#ef4444' }
                                ]} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[0, 100]} />
                                    <Tooltip />
                                    <Bar dataKey="A" radius={[10, 10, 10, 10]} barSize={30}>
                                        {[
                                            { color: '#8B5CF6' }, { color: '#06b6d4' }, { color: '#10b981' }, { color: '#f59e0b' }, { color: '#ef4444' }
                                        ].map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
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
                        <h3 className="text-sm font-black text-gray-900 mb-6 flex items-center gap-2"><Award size={18} className="text-[#8B5CF6]" /> تقدم الحفظ</h3>
                        <div className="space-y-6">
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">الجزء الحالي</p>
                                    <h4 className="text-2xl font-black text-gray-900">{studentMemorization.juz} <span className="text-xs text-gray-400">من 30</span></h4>
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">آخر سورة</p>
                                    <h4 className="text-lg font-black text-[#8B5CF6]">{studentMemorization.surah}</h4>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black">
                                    <span className="text-gray-500">نسبة الإنجاز</span>
                                    <span className="text-[#8B5CF6]">{memorizationPercentage}%</span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#8B5CF6] rounded-full transition-all duration-1000"
                                        style={{ width: `${memorizationPercentage}%` }}
                                    />
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm text-[#8B5CF6]"><CalendarDays size={16} /></div>
                                    <span className="text-[10px] font-bold text-gray-500">آخر تحديث</span>
                                </div>
                                <span className="text-[10px] font-black text-gray-900">{new Date().toLocaleDateString('ar-EG')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'schedule' && (
                <div className="animate-in fade-in space-y-4">
                    <WeeklySchedule entries={formattedSchedule} isEditable={false} />
                </div>
            )}

            {activeTab === 'assignments' && (
                <div className="space-y-4 animate-in fade-in">
                    {assignments.map(assignment => (
                        <div key={assignment.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="text-sm font-black text-gray-900">{assignment.title}</h4>
                                    <span className="text-[10px] font-bold text-[#8B5CF6] bg-[#8B5CF6]/10 px-2 py-1 rounded-lg mt-1 inline-block">{assignment.subject}</span>
                                </div>
                                <div className="text-center bg-gray-50 px-3 py-1 rounded-xl">
                                    <span className="block text-xs font-black text-gray-600">{assignment.dueDate}</span>
                                    <span className="text-[8px] font-bold text-gray-400">آخر موعد</span>
                                </div>
                            </div>
                            {assignment.description && (
                                <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-2xl">{assignment.description}</p>
                            )}
                        </div>
                    ))}
                    {assignments.length === 0 && <div className="text-center py-10 text-gray-300 font-bold text-xs">لا توجد واجبات</div>}
                </div>
            )}

            {activeTab === 'attendance' && (
                <div className="space-y-4 animate-in fade-in">
                    <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm text-center">
                        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-2xl font-black shadow-lg ${attendance[studentId] === 'PRESENT' ? 'bg-emerald-500' : attendance[studentId] === 'ABSENT' ? 'bg-red-500' : attendance[studentId] === 'LATE' ? 'bg-amber-500' : 'bg-gray-300'}`}>
                            {attendance[studentId] === 'PRESENT' ? '✓' : attendance[studentId] === 'ABSENT' ? '✗' : attendance[studentId] === 'LATE' ? '⏰' : '؟'}
                        </div>
                        <h3 className="text-lg font-black text-gray-900 mt-4">
                            {attendance[studentId] === 'PRESENT' ? 'حاضر اليوم' : attendance[studentId] === 'ABSENT' ? 'غائب اليوم' : attendance[studentId] === 'LATE' ? 'متأخر اليوم' : 'لم يُسجل الحضور'}
                        </h3>
                    </div>
                </div>
            )}

            {activeTab === 'chat' && (
                <div className="animate-in fade-in h-[500px] flex flex-col">
                    <div className="bg-white rounded-[2.5rem] border shadow-sm flex-1 flex flex-col overflow-hidden">
                        <div className="p-4 border-b bg-gray-50/50 flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#26A69A] rounded-xl flex items-center justify-center text-white shadow-sm"><UserCircle size={24} /></div>
                            <div>
                                <h4 className="font-black text-sm text-gray-900">معلم الفصل</h4>
                                <p className="text-[10px] text-gray-500 font-bold">متصل الآن</p>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                            {messages
                                .filter(m =>
                                    (m.senderId === student.id && m.receiverId === student.responsibleTeacherId) ||
                                    (m.senderId === student.responsibleTeacherId && m.receiverId === student.id)
                                )
                                .map(msg => (
                                    <div key={msg.id} className={`flex ${msg.senderId === student.id ? 'justify-start' : 'justify-end'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-bold ${msg.senderId === student.id
                                            ? 'bg-[#8B5CF6] text-white rounded-tr-none'
                                            : 'bg-white border text-gray-700 rounded-tl-none'
                                            }`}>
                                            {msg.content}
                                            <span className={`block text-[8px] mt-1 ${msg.senderId === student.id ? 'text-white/50' : 'text-gray-400'}`}>
                                                {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            {messages.filter(m =>
                                (m.senderId === student.id && m.receiverId === student.responsibleTeacherId) ||
                                (m.senderId === student.responsibleTeacherId && m.receiverId === student.id)
                            ).length === 0 && (
                                    <div className="text-center text-gray-300 text-xs font-bold mt-10">ابدأ المحادثة مع المعلم</div>
                                )}
                        </div>

                        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t flex gap-2">
                            <input
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                placeholder="اكتب رسالتك..."
                                className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                            />
                            <button type="submit" disabled={!newMessage.trim()} className="bg-[#8B5CF6] text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed">
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
