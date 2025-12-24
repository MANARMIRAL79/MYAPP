
import React, { useState, useEffect, useRef } from 'react';
import { User, AppNotification } from '../types';
import { LogOut, User as UserIcon, Bell, MessageSquare, AlertTriangle, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onNotificationClick: (n: AppNotification) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, notifications, onMarkAllRead, onNotificationClick }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'msg': return <MessageSquare size={16} className="text-indigo-500" />;
      case 'alert': return <AlertTriangle size={16} className="text-red-500" />;
      default: return <ShieldCheck size={16} className="text-emerald-500" />;
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 px-4 py-3 flex justify-between items-center h-14">
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="شعار المدرسة القرآنية" className="w-10 h-10 rounded-lg object-contain" />
        <span className="text-sm font-black text-gray-800">المدرسة القرآنية</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-50 relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[8px] text-white font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute left-0 mt-3 w-80 bg-white border border-gray-100 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 z-[100]">
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <h4 className="font-black text-xs">التنبيهات</h4>
                <button onClick={() => { onMarkAllRead(); setShowNotifications(false); }} className="text-[10px] text-indigo-600 font-black">الكل مقروء</button>
              </div>
              <div className="max-h-[350px] overflow-y-auto no-scrollbar">
                {notifications.map(n => (
                  <div key={n.id} onClick={() => { onNotificationClick(n); setShowNotifications(false); }} className={`p-4 hover:bg-gray-50 transition-all cursor-pointer border-b last:border-0 ${!n.read ? 'bg-indigo-50/30' : ''}`}>
                    <div className="flex gap-3">
                      <div className="shrink-0">{getIcon(n.type)}</div>
                      <div className="flex-1">
                        <h5 className="font-black text-[11px] mb-0.5">{n.title}</h5>
                        <p className="text-[10px] text-gray-500 line-clamp-2">{n.body}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button onClick={onLogout} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
