export type UserRole = 'admin' | 'teacher' | 'student';

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
};

export type Department = {
  id: string;
  name: string;
};

export type Student = UserProfile & {
  role: 'student';
  departmentId: string;
  semester: number;
};

export type Teacher = UserProfile & {
  role: 'teacher';
  departmentId: string;
};

export type Admin = UserProfile & {
  role: 'admin';
};

export type Course = {
  id: string;
  name: string;
  departmentId: string;
  teacherId: string;
};

export type Enrollment = {
  studentId: string;
  courseId: string;
};

export type AttendanceStatus = 'present' | 'absent';

export type AttendanceRecord = {
  id: string;
  studentId: string;
  courseId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  notes?: string;
};
