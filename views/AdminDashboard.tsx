
import React, { useState, useEffect } from 'react';
import { User, Student, Role, Classroom, AppNotification, ScheduleEntry } from '../types';
import {
  LayoutDashboard, Users as UsersIcon, GraduationCap, DoorOpen, Plus, Trash2, Edit2, Search, CheckCircle, AlertTriangle, UserPlus, Briefcase, BookOpen, Filter, X, Calendar, MapPin, UserCheck, UserX, Clock, Database, Lock, User as UserIcon, Phone, Mail, Award, Shield, Key, CalendarDays, MessageSquare
} from 'lucide-react';
import WeeklySchedule from '../components/WeeklySchedule';

interface AdminDashboardProps {
  user: User;
  addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, addNotification }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'students' | 'classes' | 'schedule' | 'announcements' | 'messages'>('overview');
  const [showToast, setShowToast] = useState<string | null>(null);

  const APPROVED_CLASSES = [
    "عبد الله بن عباس", "عبد الله بن عمر", "معاوية بن أبي سفيان",
    "زيد بن ثابت", "عثمان بن عفان", "عبد الله بن مسعود",
    "أم سلمى", "عائشة أم المؤمنين", "حفصة أم المؤمنين",
    "قاعة المحاضرات", "المكتبة"
  ];

  const DAYS_LIST = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

  // --- States ---
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('edura_users');
    return saved ? JSON.parse(saved) : [
      { id: 'u1', username: 'admin1', password: '123', name: 'إبراهيم علي', role: 'SUPER_ADMIN', email: 'admin@edura.com', status: 'ACTIVE', hiringDate: '2020-01-10', phone: '0501234567', birthDate: '1985-05-15', address: 'الرياض، حي النرجس' }
    ];
  });

  const [classes, setClasses] = useState<Classroom[]>(() => {
    const saved = localStorage.getItem('edura_classes');
    if (saved) return JSON.parse(saved);
    return APPROVED_CLASSES.map((name, index) => ({
      id: `c${index + 1}`, className: name, capacity: 30, gradeLevel: 'عام', currentStudentCount: 0
    }));
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('edura_students');
    return saved ? JSON.parse(saved) : [];
  });

  const [globalSchedule, setGlobalSchedule] = useState<ScheduleEntry[]>(() => {
    const saved = localStorage.getItem('edura_global_schedule');
    return saved ? JSON.parse(saved) : [];
  });

  // --- Modal & Form States ---
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingScheduleEntry, setEditingScheduleEntry] = useState<ScheduleEntry | null>(null);

  const initialUserForm: Partial<User> = { name: '', username: '', password: '', role: 'TEACHER', email: '', status: 'ACTIVE', specialization: '', qualification: '', hiringDate: new Date().toISOString().split('T')[0], phone: '', birthDate: '', address: '' };

  // حقول الطالب الـ 11 المعتمدة نهائياً
  const initialStudentForm: Partial<Student> = {
    name: '',
    username: '',
    password: '',
    birthDate: '',
    parentName: '',
    parentPhone: '',
    parentUsername: '',
    parentPassword: '',
    address: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
    gradeLevel: 'الأول الثانوي',
    classId: '',
    responsibleTeacherId: '',
    status: 'ACTIVE'
  };

  const initialScheduleForm: Partial<ScheduleEntry> = { day: 'السبت', time: '08:00 - 09:00', subject: '', teacherId: '', classId: '' };

  const [userForm, setUserForm] = useState<Partial<User>>(initialUserForm);
  const [studentForm, setStudentForm] = useState<Partial<Student>>(initialStudentForm);
  const [scheduleForm, setScheduleForm] = useState<Partial<ScheduleEntry>>(initialScheduleForm);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'user' | 'student' | 'schedule', id: string } | null>(null);

  useEffect(() => { localStorage.setItem('edura_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('edura_classes', JSON.stringify(classes)); }, [classes]);
  useEffect(() => { localStorage.setItem('edura_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('edura_global_schedule', JSON.stringify(globalSchedule)); }, [globalSchedule]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  // --- Logic ---
  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      setUsers(users.map(u => u.id === editingUserId ? { ...u, ...userForm as User } : u));
      triggerToast("تم تحديث ملف الموظف ✨");
    } else {
      const newUser = { ...userForm as User, id: 'u' + Date.now() };
      setUsers([...users, newUser]);
      triggerToast("تم تسجيل الموظف الجديد ✅");
    }
    setIsUserModalOpen(false);
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudentId) {
      setStudents(students.map(s => s.id === editingStudentId ? { ...s, ...studentForm as Student } : s));
      triggerToast("تم تحديث بيانات الطالب ✨");
    } else {
      const newStudent = { ...studentForm as Student, id: 's' + Date.now(), userId: 'u' + Date.now(), parentId: 'p' + Math.floor(Math.random() * 1000) };
      setStudents([...students, newStudent]);
      setClasses(classes.map(c => c.id === studentForm.classId ? { ...c, currentStudentCount: c.currentStudentCount + 1 } : c));
      triggerToast("تم تسجيل الطالب الجديد ✅");
    }
    setIsStudentModalOpen(false);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingScheduleEntry) {
      setGlobalSchedule(globalSchedule.map(s => s.id === editingScheduleEntry.id ? { ...s, ...scheduleForm as ScheduleEntry } : s));
      triggerToast("تم تحديث الحصة في الجدول ✨");
    } else {
      const newEntry = { ...scheduleForm as ScheduleEntry, id: 'sch-' + Date.now() };
      setGlobalSchedule([...globalSchedule, newEntry]);
      triggerToast("تمت إضافة الحصة للجدول ✅");
    }
    setIsScheduleModalOpen(false);
  };

  const executeDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'schedule') {
      setGlobalSchedule(globalSchedule.filter(s => s.id !== deleteConfirm.id));
    } else if (deleteConfirm.type === 'student') {
      const s = students.find(x => x.id === deleteConfirm.id);
      if (s) setClasses(classes.map(c => c.id === s.classId ? { ...c, currentStudentCount: Math.max(0, c.currentStudentCount - 1) } : c));
      setStudents(students.filter(x => x.id !== deleteConfirm.id));
    } else {
      setUsers(users.filter(x => x.id !== deleteConfirm.id));
    }
    setDeleteConfirm(null);
    triggerToast("تم الحذف بنجاح");
  };

  const formattedSchedule = globalSchedule.map(entry => ({
    ...entry,
    teacher: users.find(u => u.id === entry.teacherId)?.name || 'غير محدد',
    room: classes.find(c => c.id === entry.classId)?.className || 'غير محدد'
  }));

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500">
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/95 text-white px-6 py-3 rounded-full shadow-2xl z-[300] text-xs font-black flex items-center gap-2 animate-in slide-in-from-bottom-5">
          <CheckCircle size={14} className="text-emerald-400" /> {showToast}
        </div>
      )}

      {/* Navigation (Sticky) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t px-4 py-3 flex justify-between items-center z-50">
        {[
          { id: 'overview', label: 'الرئيسية', icon: <LayoutDashboard size={22} /> },
          { id: 'users', label: 'الموظفين', icon: <UsersIcon size={22} /> },
          { id: 'students', label: 'الطلاب', icon: <GraduationCap size={22} /> },
          { id: 'schedule', label: 'الجدول', icon: <CalendarDays size={22} /> },
          { id: 'announcements', label: 'الإعلانات', icon: <Award size={22} /> },
          { id: 'messages', label: 'الرسائل', icon: <MessageSquare size={22} /> },
        ].map(tab => (
          <button
            key={tab.id} onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab.id ? 'text-[#3F51B5] scale-110' : 'text-gray-400 opacity-60'}`}
          >
            <div className={`${activeTab === tab.id ? 'bg-indigo-50 p-2 rounded-2xl' : ''}`}>{tab.icon}</div>
            <span className="text-[9px] font-black">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6 pb-20">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black text-gray-900">المدرسة القرآنية</h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">نظام إدارة المدرسة</p>
            </div>
            <div className="p-3 bg-[#3F51B5] text-white rounded-2xl shadow-xl flex items-center gap-2">
              <Shield size={20} />
              <span className="text-[10px] font-black uppercase">{user.role}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-[2.5rem] border shadow-sm text-center">
              <UsersIcon className="text-[#3F51B5] mb-2 mx-auto" size={24} />
              <h4 className="text-2xl font-black">{users.length}</h4>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">طاقم العمل</p>
            </div>
            <div className="bg-[#3F51B5] p-5 rounded-[2.5rem] text-white shadow-xl text-center">
              <GraduationCap className="text-white/40 mb-2 mx-auto" size={24} />
              <h4 className="text-2xl font-black">{students.length}</h4>
              <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">طلاب مسجلين</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4 pb-20">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xl font-black text-gray-900">إدارة الموظفين</h2>
            <button onClick={() => { setEditingUserId(null); setUserForm(initialUserForm); setIsUserModalOpen(true); }} className="bg-[#3F51B5] text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-all"><Plus size={20} /></button>
          </div>
          {users.map(u => (
            <div key={u.id} className="bg-white p-6 rounded-[3rem] border shadow-sm space-y-4 relative overflow-hidden">
              <div className={`absolute top-6 left-6 px-3 py-1 rounded-full text-[8px] font-black uppercase ${u.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-600' : 'bg-[#3F51B5]/20 text-[#3F51B5]'}`}>
                {u.role}
              </div>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-50 text-[#3F51B5] rounded-2xl flex items-center justify-center text-xl font-black border">{u.name.charAt(0)}</div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">{u.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold">@{u.username} • {u.specialization || 'إداري'}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => { setEditingUserId(u.id); setUserForm(u); setIsUserModalOpen(true); }} className="flex-1 bg-indigo-50 text-[#3F51B5] py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px]">
                  <Edit2 size={14} /> الملف الوظيفي الكامل
                </button>
                <button onClick={() => setDeleteConfirm({ type: 'user', id: u.id })} className="w-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'students' && (
        <div className="space-y-4 pb-20">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xl font-black text-gray-900">سجل الطلاب والبيانات</h2>
            <button onClick={() => { setEditingStudentId(null); setStudentForm(initialStudentForm); setIsStudentModalOpen(true); }} className="bg-[#3F51B5] text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-all"><Plus size={20} /></button>
          </div>
          {students.map(s => (
            <div key={s.id} className="bg-white p-6 rounded-[2.5rem] border shadow-sm space-y-4 relative overflow-hidden">
              <div className={`absolute top-6 left-6 px-3 py-1 rounded-full text-[8px] font-black uppercase ${s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                {s.status === 'ACTIVE' ? 'نشط' : 'غير نشط'}
              </div>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-indigo-50 text-[#3F51B5] rounded-2xl flex items-center justify-center text-xl font-black shadow-inner">{s.name.charAt(0)}</div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">{s.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold">ولي الأمر: {s.parentName} | {s.parentPhone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t text-[10px] font-bold text-gray-500">
                <div className="flex items-center gap-2"><MapPin size={12} /> {s.address}</div>
                <div className="flex items-center gap-2"><DoorOpen size={12} /> {classes.find(c => c.id === s.classId)?.className || 'لم تحدد'}</div>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => { setEditingStudentId(s.id); setStudentForm(s); setIsStudentModalOpen(true); }} className="flex-1 bg-gray-50 text-[#3F51B5] py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px]">
                  <Edit2 size={14} /> تعديل بيانات الطالب الكاملة
                </button>
                <button onClick={() => setDeleteConfirm({ type: 'student', id: s.id })} className="w-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="space-y-4 pb-20">
          <div className="flex justify-between items-center px-2">
            <div>
              <h2 className="text-xl font-black text-gray-900">الجدول الدراسي العام</h2>
              <p className="text-[10px] text-gray-400 font-bold tracking-wider">تحكم مركزي للمشرف العام (من السبت إلى الخميس)</p>
            </div>
            {['SUPER_ADMIN', 'ADMIN'].includes(user.role) && (
              <button onClick={() => { setEditingScheduleEntry(null); setScheduleForm(initialScheduleForm); setIsScheduleModalOpen(true); }} className="bg-[#3F51B5] text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-all"><Plus size={20} /></button>
            )}
          </div>
          <WeeklySchedule
            entries={formattedSchedule}
            isEditable={['SUPER_ADMIN', 'ADMIN'].includes(user.role)}
            onAddEntry={(day) => { setEditingScheduleEntry(null); setScheduleForm({ ...initialScheduleForm, day }); setIsScheduleModalOpen(true); }}
            onEditEntry={(entry) => { setEditingScheduleEntry(entry); setScheduleForm(entry); setIsScheduleModalOpen(true); }}
            onDeleteEntry={(id) => setDeleteConfirm({ type: 'schedule', id })}
          />
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="space-y-4 pb-20">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">القاعات الدراسية</h2>
            <p className="text-[10px] text-gray-400 font-bold tracking-wider">القاعات الـ 11 المعتمدة من الإدارة</p>
          </div>
          {classes.map(c => (
            <div key={c.id} className="bg-white p-6 rounded-[2.5rem] border shadow-sm flex items-center justify-between transition-all hover:scale-[1.01]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 text-[#3F51B5] rounded-2xl flex items-center justify-center shadow-inner"><DoorOpen size={24} /></div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">{c.className}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">السعة: {c.capacity} طالب</p>
                </div>
              </div>
              <div className="text-left bg-indigo-50 px-4 py-2 rounded-2xl">
                <div className="text-[18px] font-black text-[#3F51B5] leading-none">{c.currentStudentCount}</div>
                <div className="text-[8px] font-black text-gray-400 uppercase">طالب</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="space-y-4 pb-20 animate-in fade-in">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">الإعلانات والتعاميم 📢</h2>
            <p className="text-[10px] text-gray-400 font-bold">إرسال إشعارات للأولياء والطلاب</p>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm space-y-4">
            {/* اختيار المستقبلين */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">إرسال إلى</label>
              <select
                id="announcement-target"
                className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]"
                defaultValue="all"
              >
                <option value="all">📢 الجميع</option>
                <option value="male_teachers">👨‍🏫 المعلمين</option>
                <option value="female_teachers">👩‍🏫 المعلمات</option>
                <option value="all_teachers">👥 المعلمين والمعلمات</option>
                <option value="parents">👨‍👩‍👧 أولياء الأمور</option>
                <option value="students">🎓 الطلاب</option>
                <optgroup label="حسب الفصل">
                  {classes.map(c => (
                    <option key={c.id} value={`class-${c.id}`}>🏫 فصل: {c.className}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <textarea
              id="announcement-text"
              className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none min-h-[120px] focus:ring-2 focus:ring-[#3F51B5]"
              placeholder="اكتب نص الإعلان هنا..."
            ></textarea>

            <button
              onClick={() => {
                const target = (document.getElementById('announcement-target') as HTMLSelectElement)?.value;
                const text = (document.getElementById('announcement-text') as HTMLTextAreaElement)?.value;
                if (!text?.trim()) {
                  triggerToast("⚠️ يرجى كتابة نص الإعلان");
                  return;
                }
                let targetLabel = 'الجميع';
                if (target === 'male_teachers') targetLabel = 'المعلمين';
                else if (target === 'female_teachers') targetLabel = 'المعلمات';
                else if (target === 'all_teachers') targetLabel = 'المعلمين والمعلمات';
                else if (target === 'parents') targetLabel = 'أولياء الأمور';
                else if (target === 'students') targetLabel = 'الطلاب';
                else if (target?.startsWith('class-')) {
                  const classId = target.replace('class-', '');
                  targetLabel = `فصل ${classes.find(c => c.id === classId)?.className || ''}`;
                }
                addNotification({
                  title: 'إعلان جديد',
                  body: text,
                  type: 'announcement'
                });
                (document.getElementById('announcement-text') as HTMLTextAreaElement).value = '';
                triggerToast(`تم إرسال الإعلان إلى ${targetLabel} بنجاح 🚀`);
              }}
              className="w-full py-4 bg-[#3F51B5] text-white rounded-2xl font-black shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Award size={18} />
              إرسال الإعلان
            </button>
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="space-y-4 pb-20 animate-in fade-in">
          <div className="px-2">
            <h2 className="text-xl font-black text-gray-900">الرسائل الواردة 💬</h2>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white p-5 rounded-[2.5rem] border shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-[#3F51B5]"><Mail size={20} /></div>
                <div>
                  <h4 className="text-sm font-black text-gray-900">ولي أمر الطالب أحمد</h4>
                  <p className="text-[10px] text-gray-400 font-bold">استفسار بخصوص الرحلة القادمة...</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm flex flex-col justify-end p-4 animate-in fade-in">
          <div className="bg-white w-full rounded-[3.5rem] shadow-2xl p-8 animate-slide-up max-h-[92vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-white py-2 z-10">
              <h3 className="text-xl font-black text-gray-900">{editingUserId ? 'تعديل بيانات الموظف' : 'تسجيل موظف جديد'}</h3>
              <button onClick={() => setIsUserModalOpen(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleUserSubmit} className="space-y-5 pb-10 text-right">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">الاسم الكامل</label>
                <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">اسم المستخدم</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">كلمة المرور</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} required={!editingUserId} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">الدور الوظيفي</label>
                  <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value as any })} required>
                    <option value="TEACHER">معلم</option>
                    <option value="ADMIN">إداري</option>
                    <option value="SUPER_ADMIN">مشرف عام</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">الحالة</label>
                  <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.status} onChange={e => setUserForm({ ...userForm, status: e.target.value as any })} required>
                    <option value="ACTIVE">نشط</option>
                    <option value="INACTIVE">غير نشط</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">البريد الإلكتروني</label>
                <input type="email" className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">التخصص</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.specialization} onChange={e => setUserForm({ ...userForm, specialization: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">المؤهل العلمي</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.qualification} onChange={e => setUserForm({ ...userForm, qualification: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">رقم الهاتف</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.phone} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">تاريخ التعيين</label>
                  <input type="date" className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={userForm.hiringDate} onChange={e => setUserForm({ ...userForm, hiringDate: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="w-full py-5 bg-[#3F51B5] text-white rounded-[2.5rem] font-black shadow-xl mt-4 active:scale-95 transition-all">حفظ بيانات الموظف</button>
            </form>
          </div>
        </div>
      )}

      {/* Student Modal (Full 11 Fields) */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm flex flex-col justify-end p-4 animate-in fade-in">
          <div className="bg-white w-full rounded-[3.5rem] shadow-2xl p-8 animate-slide-up max-h-[92vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-white py-2 z-10">
              <h3 className="text-xl font-black text-gray-900">{editingStudentId ? 'تعديل سجل الطالب' : 'تسجيل طالب جديد'}</h3>
              <button onClick={() => setIsStudentModalOpen(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleStudentSubmit} className="space-y-5 pb-10 text-right">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">1. اسم الطالب الرباعي</label>
                <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={studentForm.name} onChange={e => setStudentForm({ ...studentForm, name: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4 bg-purple-50/30 p-4 rounded-3xl border border-purple-200">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-purple-400 px-2 uppercase tracking-widest">اسم مستخدم الطالب</label>
                  <input className="w-full p-4 bg-white rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#8B5CF6]" value={studentForm.username} onChange={e => setStudentForm({ ...studentForm, username: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-purple-400 px-2 uppercase tracking-widest">كلمة مرور الطالب</label>
                  <input className="w-full p-4 bg-white rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#8B5CF6]" value={studentForm.password} onChange={e => setStudentForm({ ...studentForm, password: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">2. تاريخ الميلاد</label>
                  <input type="date" className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={studentForm.birthDate} onChange={e => setStudentForm({ ...studentForm, birthDate: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">3. تاريخ الانتساب</label>
                  <input type="date" className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={studentForm.enrollmentDate} onChange={e => setStudentForm({ ...studentForm, enrollmentDate: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">4. اسم ولي الأمر</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={studentForm.parentName} onChange={e => setStudentForm({ ...studentForm, parentName: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">رقم هاتف الولي</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={studentForm.parentPhone} onChange={e => setStudentForm({ ...studentForm, parentPhone: e.target.value })} placeholder="05xxxxxxxx" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 bg-indigo-50/30 p-4 rounded-3xl border border-#3F51B5/20">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-indigo-400 px-2 uppercase tracking-widest">5. مستخدم ولي الأمر</label>
                  <input className="w-full p-4 bg-white rounded-2xl border font-bold text-sm outline-none" value={studentForm.parentUsername} onChange={e => setStudentForm({ ...studentForm, parentUsername: e.target.value })} required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-indigo-400 px-2 uppercase tracking-widest">6. كلمة مرور ولي الأمر</label>
                  <input className="w-full p-4 bg-white rounded-2xl border font-bold text-sm outline-none" value={studentForm.parentPassword} onChange={e => setStudentForm({ ...studentForm, parentPassword: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">7. العنوان السكني</label>
                <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={studentForm.address} onChange={e => setStudentForm({ ...studentForm, address: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">8. المستوى الدراسي</label>
                <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" value={studentForm.gradeLevel} onChange={e => setStudentForm({ ...studentForm, gradeLevel: e.target.value })} required>
                  <option value="">اختر المستوى...</option>
                  <option value="أمي">أمي</option>
                  <option value="إبتدائي">إبتدائي</option>
                  <option value="متوسط">متوسط</option>
                  <option value="ثانوي">ثانوي</option>
                  <option value="جامعي">جامعي</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2">9. القاعة الدراسية</label>
                  <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none" value={studentForm.classId} onChange={e => setStudentForm({ ...studentForm, classId: e.target.value })} required>
                    <option value="">اختر القاعة...</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2">10. المعلم المسؤول</label>
                  <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-xs outline-none" value={studentForm.responsibleTeacherId} onChange={e => setStudentForm({ ...studentForm, responsibleTeacherId: e.target.value })} required>
                    <option value="">اختر المعلم...</option>
                    {users.filter(u => u.role === 'TEACHER').map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">11. حالة الطالب (نشط/غير نشط)</label>
                <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={studentForm.status} onChange={e => setStudentForm({ ...studentForm, status: e.target.value as any })} required>
                  <option value="ACTIVE">نشط</option>
                  <option value="INACTIVE">غير نشط</option>
                </select>
              </div>
              <button type="submit" className="w-full py-5 bg-[#3F51B5] text-white rounded-[2.5rem] font-black shadow-xl mt-4 active:scale-95 transition-all">إتمام عملية التسجيل</button>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Modal (Saturday to Thursday) */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm flex flex-col justify-end p-4 animate-in fade-in">
          <div className="bg-white w-full rounded-[3.5rem] shadow-2xl p-8 animate-slide-up max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-gray-900">{editingScheduleEntry ? 'تعديل موعد دراسي' : 'إضافة حصة دراسية'}</h3>
              <button onClick={() => setIsScheduleModalOpen(false)} className="p-2 bg-gray-50 rounded-full"><X size={20} /></button>
            </div>
            <form onSubmit={handleScheduleSubmit} className="space-y-5 pb-10 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2">اليوم</label>
                  <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={scheduleForm.day} onChange={e => setScheduleForm({ ...scheduleForm, day: e.target.value })} required>
                    {DAYS_LIST.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 px-2">التوقيت</label>
                  <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" placeholder="08:00 - 09:00" value={scheduleForm.time} onChange={e => setScheduleForm({ ...scheduleForm, time: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2">المادة الدراسية</label>
                <input className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none focus:ring-2 focus:ring-[#3F51B5]" placeholder="مثلاً: القرآن الكريم" value={scheduleForm.subject} onChange={e => setScheduleForm({ ...scheduleForm, subject: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2">المعلم المسؤول</label>
                <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={scheduleForm.teacherId} onChange={e => setScheduleForm({ ...scheduleForm, teacherId: e.target.value })} required>
                  <option value="">اختر المعلم...</option>
                  {users.filter(u => u.role === 'TEACHER').map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 px-2">القاعة</label>
                <select className="w-full p-4 bg-gray-50 rounded-2xl border font-bold text-sm outline-none" value={scheduleForm.classId} onChange={e => setScheduleForm({ ...scheduleForm, classId: e.target.value })} required>
                  <option value="">اختر القاعة...</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full py-5 bg-[#3F51B5] text-white rounded-[2.5rem] font-black shadow-xl mt-4">تثبيت الحصة في الجدول العام</button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in zoom-in-95">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto"><Trash2 size={40} /></div>
            <h3 className="text-xl font-black text-gray-900">تأكيد الحذف</h3>
            <p className="text-sm text-gray-400 font-bold leading-relaxed">هل أنت متأكد من حذف هذا السجل نهائياً؟</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-black text-xs">إلغاء</button>
              <button onClick={executeDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs shadow-lg">حذف نهائي</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
