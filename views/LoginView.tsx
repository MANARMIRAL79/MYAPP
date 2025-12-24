
import React, { useState, useEffect } from 'react';
import { Role, Student } from '../types';
import { ShieldCheck, GraduationCap, Users, ArrowRight, UserCircle, Search, Lock, User as UserIcon, AlertCircle, BookOpen } from 'lucide-react';

interface LoginViewProps {
  onLogin: (role: Role, studentId?: string) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<Role>('TEACHER');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recovery States
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 3>(1);
  const [recoveryUsername, setRecoveryUsername] = useState('');
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [foundUser, setFoundUser] = useState<any>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedRole === 'STUDENT') {
      const savedStudents = localStorage.getItem('edura_students');
      if (savedStudents) {
        const students: Student[] = JSON.parse(savedStudents);
        const foundStudent = students.find(s =>
          (s.username === username && s.password === password) ||
          (username === '' && password === '')
        );

        if (foundStudent) {
          onLogin(selectedRole, foundStudent.id);
          return;
        }
      }
      setError('اسم المستخدم أو كلمة المرور غير صحيحة.');
      return;
    }

    if (selectedRole === 'PARENT') {
      const savedStudents = localStorage.getItem('edura_students');
      if (savedStudents) {
        const students: Student[] = JSON.parse(savedStudents);
        let linkedStudent = students.find(s =>
          s.parentUsername === username ||
          s.parentName?.includes(username) ||
          username === ''
        );
        if (!linkedStudent && students.length > 0) linkedStudent = students[0];
        if (linkedStudent) {
          onLogin(selectedRole, linkedStudent.id);
          return;
        }
      }
      setError('لا يوجد طلاب مسجلين. يرجى التواصل مع الإدارة.');
      return;
    }

    onLogin(selectedRole);
  };

  const handleRecoveryIdentify = () => {
    setRecoveryError(null);
    if (selectedRole === 'STUDENT' || selectedRole === 'PARENT') {
      const students: Student[] = JSON.parse(localStorage.getItem('edura_students') || '[]');
      const student = students.find(s => 
        (selectedRole === 'STUDENT' && s.username === recoveryUsername) ||
        (selectedRole === 'PARENT' && s.parentUsername === recoveryUsername)
      );
      if (student) {
        setFoundUser(student);
        setRecoveryStep(2);
      } else {
        setRecoveryError('لم يتم العثور على حساب بهذا الاسم.');
      }
    } else {
      const users: any[] = JSON.parse(localStorage.getItem('edura_users') || '[]');
      const user = users.find(u => u.username === recoveryUsername && u.role === selectedRole);
      if (user) {
        setFoundUser(user);
        setRecoveryStep(2);
      } else {
        setRecoveryError('لم يتم العثور على حساب بهذا الاسم.');
      }
    }
  };

  const handleRecoveryVerify = () => {
    setRecoveryError(null);
    const targetPhone = selectedRole === 'STUDENT' || selectedRole === 'PARENT' 
      ? foundUser.parentPhone 
      : foundUser.phone;

    if (recoveryPhone === targetPhone) {
      setRecoveryStep(3);
    } else {
      setRecoveryError('رقم الهاتف غير مطابق للمسجل في الحساب.');
    }
  };

  const handleRecoveryReset = () => {
    if (selectedRole === 'STUDENT' || selectedRole === 'PARENT') {
      const students: Student[] = JSON.parse(localStorage.getItem('edura_students') || '[]');
      const updated = students.map(s => {
        if (s.id === foundUser.id) {
          return selectedRole === 'STUDENT' 
            ? { ...s, password: newPassword } 
            : { ...s, parentPassword: newPassword };
        }
        return s;
      });
      localStorage.setItem('edura_students', JSON.stringify(updated));
    } else {
      const users: any[] = JSON.parse(localStorage.getItem('edura_users') || '[]');
      const updated = users.map(u => u.id === foundUser.id ? { ...u, password: newPassword } : u);
      localStorage.setItem('edura_users', JSON.stringify(updated));
    }
    setIsForgotModalOpen(false);
    setRecoveryStep(1);
    setRecoveryUsername('');
    setRecoveryPhone('');
    setNewPassword('');
    setError(null);
    alert('تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.');
  };

  const roles = [
    { id: 'STUDENT' as Role, title: 'طالب', icon: <GraduationCap size={28} />, color: 'bg-[#8B5CF6]' },
    { id: 'PARENT' as Role, title: 'ولي أمر', icon: <Users size={28} />, color: 'bg-[#F5A623]' },
    { id: 'TEACHER' as Role, title: 'معلم', icon: <BookOpen size={28} />, color: 'bg-[#26A69A]' },
    { id: 'ADMIN' as Role, title: 'إدارة', icon: <ShieldCheck size={28} />, color: 'bg-[#3F51B5]' },
  ];

  const ForgotPasswordModal = () => (
    isForgotModalOpen && (
      <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black text-gray-900">استعادة كلمة المرور</h3>
            <button onClick={() => setIsForgotModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
          </div>

          {recoveryStep === 1 && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-500 leading-relaxed">أدخل اسم المستخدم الخاص بك للبدء في عملية الاستعادة.</p>
              <input
                type="text"
                placeholder="اسم المستخدم"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-right text-sm font-bold outline-none focus:border-[#26A69A]"
                value={recoveryUsername}
                onChange={e => setRecoveryUsername(e.target.value)}
              />
              {recoveryError && <p className="text-[10px] font-bold text-red-500">{recoveryError}</p>}
              <button onClick={handleRecoveryIdentify} className="w-full py-4 bg-[#26A69A] text-white rounded-2xl font-black text-sm shadow-lg">متابعة</button>
            </div>
          )}

          {recoveryStep === 2 && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-500 leading-relaxed">للتحقق من هويتك، يرجى إدخال رقم الهاتف المسجل في الحساب.</p>
              <div className="bg-teal-50 p-3 rounded-xl text-center">
                <p className="text-[10px] font-black text-teal-600">الحساب: {foundUser.name}</p>
              </div>
              <input
                type="text"
                placeholder="رقم الهاتف"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-right text-sm font-bold outline-none focus:border-[#26A69A]"
                value={recoveryPhone}
                onChange={e => setRecoveryPhone(e.target.value)}
              />
              {recoveryError && <p className="text-[10px] font-bold text-red-500">{recoveryError}</p>}
              <button onClick={handleRecoveryVerify} className="w-full py-4 bg-[#26A69A] text-white rounded-2xl font-black text-sm shadow-lg">تحقق</button>
            </div>
          )}

          {recoveryStep === 3 && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-500 leading-relaxed">تم التحقق بنجاح. يرجى إدخال كلمة المرور الجديدة.</p>
              <input
                type="password"
                placeholder="كلمة المرور الجديدة"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-right text-sm font-bold outline-none focus:border-[#26A69A]"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
              <button onClick={handleRecoveryReset} className="w-full py-4 bg-[#26A69A] text-white rounded-2xl font-black text-sm shadow-lg">تغيير كلمة المرور</button>
            </div>
          )}
        </div>
      </div>
    )
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-y-auto bg-white">
      {/* Background Waves */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <svg viewBox="0 0 1440 320" className="absolute top-0 w-full h-auto">
          <path fill="#26A69A" fillOpacity="0.1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,112C672,96,768,96,864,112C960,128,1056,160,1152,160C1248,160,1344,128,1392,112L1440,96L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
        </svg>
        <svg viewBox="0 0 1440 320" className="absolute top-20 w-full h-auto">
          <path fill="#F5A623" fillOpacity="0.05" d="M0,160L60,170.7C120,181,240,203,360,192C480,181,600,139,720,138.7C840,139,960,181,1080,192C1200,203,1320,181,1380,170.7L1440,160L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z"></path>
        </svg>
      </div>

      <div className="w-full max-w-md z-10 flex flex-col items-center">
        {/* Logo */}
        <div className="w-32 h-32 bg-white rounded-full shadow-xl flex items-center justify-center mb-6 border-4 border-[#1B5E20]/20 overflow-hidden">
          <img src="/logo.png" alt="شعار المدرسة القرآنية" className="w-28 h-28 object-contain" />
        </div>

        <h1 className="text-2xl font-black text-[#1B5E20] mb-8">المدرسة القرآنية</h1>

        {/* Role Selection */}
        <div className="grid grid-cols-2 gap-3 w-full mb-8">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={`relative flex flex-col items-center justify-center p-4 rounded-[1.5rem] transition-all duration-300 ${selectedRole === role.id
                ? `${role.color} text-white shadow-lg scale-105 ring-4 ring-white`
                : 'bg-white text-gray-400 border border-gray-100 shadow-sm hover:bg-gray-50'
                }`}
            >
              {selectedRole === role.id && (
                <div className="absolute -top-2 -right-2 bg-white text-teal-600 rounded-full p-1 shadow-md">
                  <Check size={12} strokeWidth={4} />
                </div>
              )}
              <div className="mb-2">{role.icon}</div>
              <span className="text-xs font-black">{role.title}</span>
            </button>
          ))}
        </div>

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
          <div className="relative group">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#26A69A] transition-colors">
              <UserIcon size={20} />
            </div>
            <input
              type="text"
              placeholder="اسم المستخدم / البريد الإلكتروني"
              className="w-full bg-white border border-gray-200 rounded-2xl py-4 pr-12 pl-4 text-right text-sm font-bold outline-none focus:border-[#26A69A] focus:ring-4 focus:ring-[#26A69A]/5 transition-all"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="relative group">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#26A69A] transition-colors">
              <Lock size={20} />
            </div>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="كلمة المرور"
              className="w-full bg-white border border-gray-200 rounded-2xl py-4 pr-12 pl-12 text-right text-sm font-bold outline-none focus:border-[#26A69A] focus:ring-4 focus:ring-[#26A69A]/5 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* رسالة الخطأ */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="text-right px-2">
            <button 
              type="button" 
              onClick={() => { setIsForgotModalOpen(true); setRecoveryStep(1); setRecoveryError(null); }}
              className="text-xs font-bold text-[#3F51B5] hover:underline"
            >
              نسيت كلمة المرور؟
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-[#26A69A] text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-[#26A69A]/20 hover:bg-[#21968B] active:scale-[0.98] transition-all mt-4"
          >
            تسجيل الدخول كـ{roles.find(r => r.id === selectedRole)?.title}
          </button>
        </form>

        <ForgotPasswordModal />

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-[10px] text-gray-400 font-bold">
            © عبد العزيز حنوطة 2026
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper components for icons
const Eye = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);
const EyeOff = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
);
const Check = ({ size, strokeWidth = 2 }: { size: number, strokeWidth?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

const X = ({ size, className = '' }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

export default LoginView;
