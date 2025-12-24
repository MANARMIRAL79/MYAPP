
export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: Role;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  birthDate?: string;
  address?: string;
  specialization?: string;
  qualification?: string;
  hiringDate?: string;
  phone?: string;
}

export interface Classroom {
  id: string;
  className: string;
  capacity: number;
  gradeLevel: string;
  currentStudentCount: number;
}

export interface Student {
  id: string;
  userId: string;
  name: string;
  username?: string;
  password?: string;
  birthDate: string;
  parentName: string;
  parentPhone?: string;
  parentId: string;
  parentUsername?: string;
  parentPassword?: string;
  address: string;
  enrollmentDate: string;
  gradeLevel: string;
  classId: string;
  responsibleTeacherId: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Evaluation {
  studentId: string;
  memorization: number;
  revision: number;
  behavior: number;
  participation: number;
  homework: number;
  date: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'alert' | 'msg' | 'admin' | 'announcement';
  read: boolean;
  metadata?: {
    studentId?: string;
    type?: 'chat';
  };
}

export interface ScheduleEntry {
  id: string;
  day: string;
  time: string;
  subject: string;
  teacherId: string; // رابط مع User ID
  classId: string;   // رابط مع Classroom ID
  // الحقول التالية تستخدم للعرض فقط في المكون
  teacher?: string;
  room?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  status: 'ACTIVE' | 'CLOSED';
  submissions: number;
  description?: string;
  classId?: string;
  teacherId?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
}
