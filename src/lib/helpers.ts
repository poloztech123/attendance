import { attendanceRecords, courses, departments, enrollments, students, teachers } from './data';
import type { AttendanceRecord, Course, Department, Student, Teacher } from './types';

export const AT_RISK_THRESHOLD = 75;

export const getDepartmentById = (id: string): Department | undefined => {
  return departments.find(d => d.id === id);
};

export const getTeacherById = (id: string): Teacher | undefined => {
  return teachers.find(t => t.id === id);
};

export const getStudentById = (id: string): Student | undefined => {
  return students.find(s => s.id === id);
};

export const getCourseById = (id: string): Course | undefined => {
  return courses.find(c => c.id === id);
};

export const getCoursesForTeacher = (teacherId: string): Course[] => {
  return courses.filter(c => c.teacherId === teacherId);
};

export const getCoursesForStudent = (studentId: string): Course[] => {
  const studentEnrollments = enrollments.filter(e => e.studentId === studentId);
  return courses.filter(c => studentEnrollments.some(e => e.courseId === c.id));
};

export const getStudentsForCourse = (courseId: string): Student[] => {
  const courseEnrollments = enrollments.filter(e => e.courseId === courseId);
  return students.filter(s => courseEnrollments.some(e => e.studentId === s.id));
};

export const getAttendanceForStudentInCourse = (studentId: string, courseId: string) => {
  const records = attendanceRecords.filter(r => r.studentId === studentId && r.courseId === courseId);
  const attended = records.filter(r => r.status === 'present').length;
  const total = records.length;
  const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

  return { attended, total, percentage };
};

export const getAttendanceForCourse = (courseId: string) => {
  const records = attendanceRecords.filter(r => r.courseId === courseId);
  const attended = records.filter(r => r.status === 'present').length;
  const total = records.length;
  const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
  
  return { attended, total, percentage };
};

export const getDepartmentAttendance = (departmentId: string) => {
    const departmentCourses = courses.filter(c => c.departmentId === departmentId);
    const allRecords: AttendanceRecord[] = [];
    departmentCourses.forEach(course => {
        const courseRecords = attendanceRecords.filter(r => r.courseId === course.id);
        allRecords.push(...courseRecords);
    });
    const attended = allRecords.filter(r => r.status === 'present').length;
    const total = allRecords.length;
    const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
    
    return { attended, total, percentage };
};
