import { attendanceRecords, courses, departments, enrollments, students, teachers, courseUnits as allCourseUnits, saveAttendanceRecords as saveRecords, addEnrollment as addEnrollmentToData } from './data';
import type { AttendanceRecord, Course, CourseUnit, Department, Student, Teacher, AttendanceStatus } from './types';

export const AT_RISK_THRESHOLD = 75;

export const getDepartmentById = (id: string): Department | undefined => {
  return departments.find(d => d.id === id);
};

export const getAllDepartments = (): Department[] => {
    return departments;
};

export const getTeacherById = (id: string): Teacher | undefined => {
  return teachers.find(t => t.id === id);
};

export const getStudentById = (id: string): Student | undefined => {
  return students.find(s => s.id === id);
};

export const getStudentByRegNumber = (regNumber: string): Student | undefined => {
  return students.find(s => s.regNumber === regNumber);
};

export const getStudentByStudentNumber = (studentNumber: string): Student | undefined => {
  return students.find(s => s.studentNumber === studentNumber);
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

export const getUnenrolledCoursesForStudent = (studentId: string): Course[] => {
  const studentEnrollments = enrollments.filter(e => e.studentId === studentId);
  const enrolledCourseIds = new Set(studentEnrollments.map(e => e.courseId));
  return courses.filter(c => !enrolledCourseIds.has(c.id));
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

export const getCourseUnitsForCourse = (courseId: string): CourseUnit[] => {
  return allCourseUnits.filter(cu => cu.courseId === courseId);
};

export const addCourseUnit = (unit: Omit<CourseUnit, 'id'>) => {
    const newId = `unit-${allCourseUnits.length + 1 + Math.random()}`;
    const newUnit = { ...unit, id: newId };
    allCourseUnits.push(newUnit);
    return newUnit;
};

export const deleteCourseUnit = (unitId: string) => {
    const index = allCourseUnits.findIndex(cu => cu.id === unitId);
    if (index > -1) {
        allCourseUnits.splice(index, 1);
    }
};

export const addAttendanceRecords = (
    courseId: string, 
    attendance: Record<string, boolean>
) => {
    const newRecords = Object.entries(attendance).map(([studentId, isPresent]) => ({
        studentId,
        courseId,
        status: isPresent ? 'present' : 'absent' as 'present' | 'absent'
    }));
    saveRecords(newRecords);
};

export const addSingleAttendanceRecord = (record: { courseId: string; studentId: string; status: AttendanceStatus; }) => {
    saveRecords([record]);
};

export const addCourse = (courseData: { name: string, departmentId: string, teacherId: string }) => {
    const newCourse: Course = {
        id: `course-${courses.length + 1}-${Math.random().toString(36).substring(7)}`,
        ...courseData
    };
    courses.push(newCourse);
    return newCourse;
};

export const enrollStudentInCourse = (studentId: string, courseId: string) => {
    addEnrollmentToData(studentId, courseId);
};
