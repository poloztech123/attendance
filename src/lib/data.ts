import type { Department, Student, Teacher, Admin, Course, Enrollment, AttendanceRecord, UserProfile, CourseUnit } from './types';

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
  { id: 'student-1', name: 'John Doe', email: 'j.doe@edu.com', role: 'student', departmentId: 'dep-1', semester: 3, regNumber: 'S21B01/001', studentNumber: 'STU001', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar6/100/100' },
  { id: 'student-2', name: 'Jane Smith', email: 'j.smith@edu.com', role: 'student', departmentId: 'dep-1', semester: 3, regNumber: 'S21B01/002', studentNumber: 'STU002', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar7/100/100' },
  { id: 'student-3', name: 'Mike Johnson', email: 'm.johnson@edu.com', role: 'student', departmentId: 'dep-1', semester: 5, regNumber: 'S20B01/050', studentNumber: 'STU003', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar8/100/100' },
  { id: 'student-4', name: 'Emily White', email: 'e.white@edu.com', role: 'student', departmentId: 'dep-2', semester: 2, regNumber: 'S22B02/015', studentNumber: 'STU004', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar9/100/100' },
  { id: 'student-5', name: 'Chris Green', email: 'c.green@edu.com', role: 'student', departmentId: 'dep-3', semester: 7, regNumber: 'S19B03/007', studentNumber: 'STU005', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar10/100/100' },
  { id: 'student-6', name: 'Olivia Brown', email: 'o.brown@edu.com', role: 'student', departmentId: 'dep-2', semester: 2, regNumber: 'S22B02/018', studentNumber: 'STU006', password: '123', avatarUrl: 'https://picsum.photos/seed/avatar11/100/100' },
];

export const allUsers: UserProfile[] = [...admins, ...teachers, ...students];

export let courses: Course[] = [
  { id: 'course-1', name: 'Data Structures', departmentId: 'dep-1', teacherId: 'teacher-1' },
  { id: 'course-2', name: 'Algorithms', departmentId: 'dep-1', teacherId: 'teacher-2' },
  { id: 'course-3', name: 'Computational Theory', departmentId: 'dep-1', teacherId: 'teacher-1' },
  { id: 'course-4', name: 'Marketing Principles', departmentId: 'dep-2', teacherId: 'teacher-3' },
  { id: 'course-5', name: 'Thermodynamics', departmentId: 'dep-3', teacherId: 'teacher-4' },
];

export let courseUnits: CourseUnit[] = [
  { id: 'unit-1', courseId: 'course-1', title: 'Introduction to Linked Lists', classLocation: 'Room 101', time: 'Mon 10:00 AM' },
  { id: 'unit-2', courseId: 'course-1', title: 'Advanced Tree Traversal', classLocation: 'Room 101', time: 'Wed 10:00 AM' },
  { id: 'unit-3', courseId: 'course-2', title: 'Big O Notation', classLocation: 'Room 202', time: 'Tue 02:00 PM' },
  { id: 'unit-4', courseId: 'course-4', title: 'SWOT Analysis', classLocation: 'Bus-A', time: 'Mon 09:00 AM' },
  { id: 'unit-5', courseId: 'course-5', title: 'Laws of Thermodynamics', classLocation: 'Eng-Lab 3', time: 'Fri 11:00 AM' },
];

export let enrollments: Enrollment[] = [
  // Let's start with fewer enrollments, so students can register
  { studentId: 'student-1', courseId: 'course-1' },
  { studentId: 'student-2', courseId: 'course-2' },
  { studentId: 'student-4', courseId: 'course-4' },
  { studentId: 'student-5', courseId: 'course-5' },
];

export const addEnrollment = (studentId: string, courseId: string) => {
  const existing = enrollments.find(e => e.studentId === studentId && e.courseId === courseId);
  if (!existing) {
    enrollments.push({ studentId, courseId });
  }
};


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
      
      // Student 2 has poor attendance in course 2
      if (enrollment.studentId === 'student-2' && enrollment.courseId === 'course-2') {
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

export let attendanceRecords: AttendanceRecord[] = generateAttendance();

export const saveAttendanceRecords = (newRecords: {studentId: string, courseId: string, status: 'present' | 'absent'}[]) => {
  const date = new Date().toISOString().split('T')[0];
  
  newRecords.forEach(record => {
    const existingIndex = attendanceRecords.findIndex(ar => ar.studentId === record.studentId && ar.courseId === record.courseId && ar.date === date);
    if (existingIndex !== -1) {
      // If a record for today exists, update it.
      attendanceRecords[existingIndex].status = record.status;
    } else {
      // Otherwise, add a new one.
      const lastId = attendanceRecords.reduce((maxId, r) => Math.max(maxId, parseInt(r.id.split('-')[1])), 0);
      attendanceRecords.unshift({
          id: `att-${lastId + 1}`,
          studentId: record.studentId,
          courseId: record.courseId,
          date,
          status: record.status
      });
    }
  });
};
