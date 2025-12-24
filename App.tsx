
import React, { useState, useRef, useEffect } from 'react';
import { Role, User, AppNotification, Student } from './types';
import LoginView from './views/LoginView';
import TeacherDashboard from './views/TeacherDashboard';
import ParentDashboard from './views/ParentDashboard';
import AdminDashboard from './views/AdminDashboard';
import StudentDashboard from './views/StudentDashboard';
import Navbar from './components/Navbar';
import { Smartphone, Monitor, Wifi, BatteryMedium, Signal, ChevronUp } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMode, setIsMobileMode] = useState(true);
  const [associatedStudentId, setAssociatedStudentId] = useState<string | null>(null);
  const [selectedNotification, setSelectedNotification] = useState<AppNotification | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [chatTrigger, setChatTrigger] = useState<{ studentId?: string, timestamp: number } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: 'initial-1', title: 'مرحباً بك في إدورا', body: 'نظام إدورا التعليمي يدعم الآن أجهزة أندرويد بالكامل مع واجهة Material Design 3.', time: 'الآن', type: 'admin', read: false }
  ]);

  // Handle Scroll Visibility for FAB
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      setShowScrollTop(scrollContainerRef.current.scrollTop > 400);
    }
  };

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addNotification = (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
    const newNotification: AppNotification = {
      ...n,
      id: Math.random().toString(36).substr(2, 9),
      time: 'الآن',
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleNotificationClick = (n: AppNotification) => {
    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));

    // إذا كان الإشعار يحتوي على studentId (رسالة دردشة)، افتح الدردشة مباشرة
    if (n.metadata?.studentId || (n.type === 'msg' && n.metadata?.type === 'chat')) {
      setChatTrigger({
        studentId: n.metadata?.studentId,
        timestamp: Date.now()
      });
    } else {
      // خلاف ذلك، أظهر النافذة المنبثقة
      setSelectedNotification(n);
    }
  };

  const handleLogin = (selectedRole: Role, studentId?: string) => {
    // Try to find an existing user from localStorage to ensure IDs match
    let foundUser: User | null = null;

    if (selectedRole === 'TEACHER' || selectedRole === 'ADMIN' || selectedRole === 'SUPER_ADMIN') {
      const savedUsers = localStorage.getItem('edura_users');
      if (savedUsers) {
        const users: User[] = JSON.parse(savedUsers);
        foundUser = users.find(u => u.role === selectedRole) || null;
      }
    }

    let displayName = selectedRole === 'ADMIN' ? 'المدير العام' : selectedRole === 'TEACHER' ? 'أستاذ أحمد' : 'مستخدم';

    if (selectedRole === 'STUDENT' && studentId) {
      const savedStudents = localStorage.getItem('edura_students');
      if (savedStudents) {
        const students: Student[] = JSON.parse(savedStudents);
        const s = students.find(item => item.id === studentId);
        if (s) displayName = s.name;
      }
    } else if (selectedRole === 'PARENT' && studentId) {
      const savedStudents = localStorage.getItem('edura_students');
      if (savedStudents) {
        const students: Student[] = JSON.parse(savedStudents);
        const s = students.find(item => item.id === studentId);
        if (s) displayName = `ولي أمر ${s.name}`;
      }
    } else if (foundUser) {
      displayName = foundUser.name;
    }

    const mockUser: User = foundUser || {
      id: 'u' + Date.now(),
      username: 'user_' + selectedRole.toLowerCase(),
      name: displayName,
      role: selectedRole,
      email: 'user@edura.com',
      status: 'ACTIVE'
    };

    setAssociatedStudentId(studentId || null);
    setUser(mockUser);

    addNotification({
      title: 'تم تسجيل الدخول',
      body: `مرحباً بك مجدداً في نظام إدورا بصفتك ${mockUser.name}.`,
      type: 'admin'
    });
  };

  const handleLogout = () => {
    setUser(null);
    setAssociatedStudentId(null);
  };

  const NotificationModal = () => (
    selectedNotification && (
      <div className="absolute inset-0 z-[200] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-xl font-black text-gray-900 leading-tight">{selectedNotification.title}</h4>
            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{selectedNotification.time}</span>
          </div>
          <div className="p-6 bg-gray-50 rounded-3xl text-gray-600 text-sm leading-relaxed mb-6 max-h-[300px] overflow-y-auto">
            {selectedNotification.body}
          </div>
          <button
            onClick={() => setSelectedNotification(null)}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 active:scale-95 transition-all"
          >
            إغلاق التنبيه
          </button>
        </div>
      </div>
    )
  );

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col items-center justify-center p-0 md:p-12 font-['Cairo'] overflow-hidden">

      {/* View Switcher Toolbar */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-white/90 backdrop-blur-lg p-1.5 rounded-full shadow-2xl flex gap-1 border border-white">
        <button
          onClick={() => setIsMobileMode(true)}
          className={`px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-black transition-all ${isMobileMode ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Smartphone size={16} /> Android View
        </button>
        <button
          onClick={() => setIsMobileMode(false)}
          className={`px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-black transition-all ${!isMobileMode ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Monitor size={16} /> Desktop View
        </button>
      </div>

      <div className={`transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${isMobileMode ? 'w-[400px] h-[850px]' : 'w-full h-screen'}`}>

        <div className={`relative w-full h-full ${isMobileMode ? 'bg-[#1a1a1a] rounded-[3.5rem] p-3 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border-[8px] border-[#2c2c2c]' : 'bg-transparent'}`}>

          {isMobileMode && (
            <div className="absolute top-0 left-0 right-0 h-12 flex justify-between items-center px-10 z-[110] text-black">
              <span className="text-xs font-black">9:41</span>
              <div className="flex items-center gap-1.5">
                <Signal size={12} />
                <Wifi size={12} />
                <BatteryMedium size={12} />
              </div>
            </div>
          )}

          {isMobileMode && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#1a1a1a] z-[120] rounded-full ring-2 ring-black"></div>
          )}

          <div className={`w-full h-full relative overflow-hidden bg-white ${isMobileMode ? 'rounded-[2.8rem] pt-10' : ''}`}>
            {!user ? (
              <LoginView onLogin={handleLogin} />
            ) : (
              <div className="flex flex-col h-full bg-[#F8FAFC] relative">
                <Navbar
                  user={user}
                  onLogout={handleLogout}
                  notifications={notifications}
                  onMarkAllRead={markAllAsRead}
                  onNotificationClick={handleNotificationClick}
                />

                {/* Main Scrollable Area */}
                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-y-auto scroll-container pb-32"
                >
                  {user.role === 'STUDENT' && <StudentDashboard user={user} studentId={associatedStudentId || ''} addNotification={addNotification} />}
                  {user.role === 'TEACHER' && <TeacherDashboard user={user} addNotification={addNotification} chatTrigger={chatTrigger} />}
                  {user.role === 'PARENT' && <ParentDashboard user={user} studentId={associatedStudentId || ''} addNotification={addNotification} chatTrigger={chatTrigger} />}
                  {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && <AdminDashboard user={user} addNotification={addNotification} />}
                </div>

                {/* Floating Scroll to Top Button */}
                {showScrollTop && (
                  <button
                    onClick={scrollToTop}
                    className="absolute bottom-28 left-6 w-12 h-12 bg-white text-indigo-600 rounded-2xl shadow-2xl border border-indigo-50 flex items-center justify-center animate-in zoom-in slide-in-from-bottom-10 z-[60] active:scale-90 transition-all"
                  >
                    <ChevronUp size={24} strokeWidth={3} />
                  </button>
                )}

                <NotificationModal />
              </div>
            )}
          </div>

          {isMobileMode && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-black/20 rounded-full"></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
