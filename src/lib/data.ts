import type { Department, Student, Teacher, Admin, Course, Enrollment, AttendanceRecord, UserProfile } from './types';

export const departments: Department[] = [
  { id: 'dep-1', name: 'Computer Science' },
  { id: 'dep-2', name: 'Business Administration' },
  { id: 'dep-3', name: 'Mechanical Engineering' },
];

export const admins: Admin[] = [
  { id: 'admin-1', name: 'Dr. Evelyn Reed', email: 'e.reed@edu.com', role: 'admin', avatarUrl: 'https://picsum.photos/seed/avatar1/100/100' },
];

export const teachers: Teacher[] = [
  { id: 'teacher-1', name: 'Prof. Alan Turing', email: 'a.turing@edu.com', role: 'teacher', departmentId: 'dep-1', avatarUrl: 'https://picsum.photos/seed/avatar2/100/100' },
  { id: 'teacher-2', name: 'Prof. Ada Lovelace', email: 'a.lovelace@edu.com', role: 'teacher', departmentId: 'dep-1', avatarUrl: 'https://picsum.photos/seed/avatar3/100/100' },
  { id: 'teacher-3', name: 'Prof. Peter Drucker', email: 'p.drucker@edu.com', role: 'teacher', departmentId: 'dep-2', avatarUrl: 'https://picsum.photos/seed/avatar4/100/100' },
  { id: 'teacher-4', name: 'Prof. James Watt', email: 'j.watt@edu.com', role: 'teacher', departmentId: 'dep-3', avatarUrl: 'https://picsum.photos/seed/avatar5/100/100' },
];

export const students: Student[] = [
  { id: 'student-1', name: 'John Doe', email: 'j.doe@edu.com', role: 'student', departmentId: 'dep-1', semester: 3, avatarUrl: 'https://picsum.photos/seed/avatar6/100/100' },
  { id: 'student-2', name: 'Jane Smith', email: 'j.smith@edu.com', role: 'student', departmentId: 'dep-1', semester: 3, avatarUrl: 'https://picsum.photos/seed/avatar7/100/100' },
  { id: 'student-3', name: 'Mike Johnson', email: 'm.johnson@edu.com', role: 'student', departmentId: 'dep-1', semester: 5, avatarUrl: 'https://picsum.photos/seed/avatar8/100/100' },
  { id: 'student-4', name: 'Emily White', email: 'e.white@edu.com', role: 'student', departmentId: 'dep-2', semester: 2, avatarUrl: 'https://picsum.photos/seed/avatar9/100/100' },
  { id: 'student-5', name: 'Chris Green', email: 'c.green@edu.com', role: 'student', departmentId: 'dep-3', semester: 7, avatarUrl: 'https://picsum.photos/seed/avatar10/100/100' },
  { id: 'student-6', name: 'Olivia Brown', email: 'o.brown@edu.com', role: 'student', departmentId: 'dep-2', semester: 2, avatarUrl: 'https://picsum.photos/seed/avatar11/100/100' },
];

export const allUsers: UserProfile[] = [...admins, ...teachers, ...students];

export const courses: Course[] = [
  { id: 'course-1', name: 'Data Structures', departmentId: 'dep-1', teacherId: 'teacher-1' },
  { id: 'course-2', name: 'Algorithms', departmentId: 'dep-1', teacherId: 'teacher-2' },
  { id: 'course-3', name: 'Computational Theory', departmentId: 'dep-1', teacherId: 'teacher-1' },
  { id: 'course-4', name: 'Marketing Principles', departmentId: 'dep-2', teacherId: 'teacher-3' },
  { id: 'course-5', name: 'Thermodynamics', departmentId: 'dep-3', teacherId: 'teacher-4' },
];

export const enrollments: Enrollment[] = [
  { studentId: 'student-1', courseId: 'course-1' },
  { studentId: 'student-1', courseId: 'course-3' },
  { studentId: 'student-2', courseId: 'course-1' },
  { studentId: 'student-2', courseId: 'course-2' },
  { studentId: 'student-3', courseId: 'course-2' },
  { studentId: 'student-4', courseId: 'course-4' },
  { studentId: 'student-5', courseId: 'course-5' },
  { studentId: 'student-6', courseId: 'course-4' },
];

const generateAttendance = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  let recordId = 1;

  enrollments.forEach(enrollment => {
    // Generate 30 days of attendance data
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const day = date.getDay();

      // Skip weekends
      if (day === 0 || day === 6) continue;

      let status: 'present' | 'absent' = 'present';
      
      // Student 2 has poor attendance in course 1
      if (enrollment.studentId === 'student-2' && enrollment.courseId === 'course-1') {
        if (Math.random() < 0.6) status = 'absent';
      } else { // Others have good attendance
        if (Math.random() < 0.1) status = 'absent';
      }

      records.push({
        id: `att-${recordId++}`,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        date: date.toISOString().split('T')[0],
        status,
      });
    }
  });

  return records;
};

export const attendanceRecords: AttendanceRecord[] = generateAttendance();
