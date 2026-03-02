'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating AI-powered summaries
 * of overall attendance trends and performance for departments and courses, aimed at Admins.
 *
 * - adminDepartmentAttendanceSummary - A function that triggers the attendance summary generation process.
 * - AdminDepartmentAttendanceSummaryInput - The input type for the adminDepartmentAttendanceSummary function.
 * - AdminDepartmentAttendanceSummaryOutput - The return type for the adminDepartmentAttendanceSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DepartmentSummarySchema = z.object({
  departmentId: z.string().describe('Unique identifier for the department.'),
  departmentName: z.string().describe('Name of the department.'),
  averageAttendancePercentage: z.number().min(0).max(100).describe('Overall average attendance percentage for the department.'),
  totalCourses: z.number().int().min(0).describe('Total number of courses within the department.'),
  atRiskStudentsCount: z.number().int().min(0).describe('Number of students in the department with attendance below the threshold.'),
});

const CourseSummarySchema = z.object({
  courseId: z.string().describe('Unique identifier for the course.'),
  courseName: z.string().describe('Name of the course.'),
  departmentName: z.string().describe('Name of the department the course belongs to.'),
  teacherName: z.string().describe('Name of the teacher assigned to the course.'),
  averageAttendancePercentage: z.number().min(0).max(100).describe('Overall average attendance percentage for the course.'),
  totalStudentsEnrolled: z.number().int().min(0).describe('Total number of students enrolled in the course.'),
  atRiskStudentsCount: z.number().int().min(0).describe('Number of students in this course with attendance below the threshold.'),
});

const StudentSummarySchema = z.object({
  studentId: z.string().describe('Unique identifier for the student.'),
  studentName: z.string().describe('Full name of the student.'),
  departmentName: z.string().describe('Name of the department the student belongs to.'),
  courseName: z.string().describe('Name of the course for which this attendance percentage is relevant.'),
  attendancePercentage: z.number().min(0).max(100).describe('Current attendance percentage for the student in this course.'),
});

const AdminDepartmentAttendanceSummaryInputSchema = z.object({
  departments: z.array(DepartmentSummarySchema).describe('List of department summaries.'),
  courses: z.array(CourseSummarySchema).describe('List of course summaries.'),
  students: z.array(StudentSummarySchema).describe('List of individual student attendance summaries, especially for those at risk.'),
  atRiskThreshold: z.number().min(0).max(100).describe('The attendance percentage threshold below which a student is considered at-risk.'),
});
export type AdminDepartmentAttendanceSummaryInput = z.infer<typeof AdminDepartmentAttendanceSummaryInputSchema>;

const DepartmentInsightSchema = z.object({
  departmentId: z.string().describe('Unique identifier for the department.'),
  departmentName: z.string().describe('Name of the department.'),
  summary: z.string().describe('A detailed summary and insights for this department, highlighting trends, high/low attendance courses, and at-risk student counts.'),
});

const CourseInsightSchema = z.object({
  courseId: z.string().describe('Unique identifier for the course.'),
  courseName: z.string().describe('Name of the course.'),
  departmentName: z.string().describe('Name of the department the course belongs to.'),
  summary: z.string().describe('A detailed summary and insights for this specific course, including attendance trends, performance, and potential impact on students.'),
});

const AtRiskStudentDetailSchema = z.object({
  studentId: z.string().describe('Unique identifier for the student.'),
  studentName: z.string().describe('Full name of the student.'),
  departmentName: z.string().describe('Name of the department the student belongs to.'),
  courseName: z.string().describe('Name of the course where the student has low attendance.'),
  attendancePercentage: z.number().min(0).max(100).describe('The attendance percentage of the at-risk student.'),
  recommendation: z.string().describe('A brief, actionable recommendation for this student (e.g., "requires counseling", "monitor closely", "contact parents").'),
});

const AdminDepartmentAttendanceSummaryOutputSchema = z.object({
  overallSummary: z.string().describe('A general overview summary of attendance across all departments and courses, highlighting overall trends and key findings.'),
  departmentInsights: z.array(DepartmentInsightSchema).describe('Detailed insights for each department, summarizing their attendance performance.'),
  courseInsights: z.array(CourseInsightSchema).describe('Detailed insights for each course, summarizing their attendance performance.'),
  atRiskStudentsReport: z.array(AtRiskStudentDetailSchema).describe('A list of students identified as at-risk due to low attendance, with specific recommendations.'),
});
export type AdminDepartmentAttendanceSummaryOutput = z.infer<typeof AdminDepartmentAttendanceSummaryOutputSchema>;

export async function adminDepartmentAttendanceSummary(input: AdminDepartmentAttendanceSummaryInput): Promise<AdminDepartmentAttendanceSummaryOutput> {
  return adminDepartmentAttendanceSummaryFlow(input);
}

const attendanceSummaryPrompt = ai.definePrompt({
  name: 'adminDepartmentAttendanceSummaryPrompt',
  input: { schema: AdminDepartmentAttendanceSummaryInputSchema },
  output: { schema: AdminDepartmentAttendanceSummaryOutputSchema },
  prompt: `You are an AI assistant tasked with generating comprehensive attendance summaries for an educational institution's administration.
Your goal is to provide actionable insights into attendance trends and identify areas needing attention.

Here is the attendance data:

### General Context
- The threshold for considering a student 'at-risk' due to low attendance is {{atRiskThreshold}}%.

### Department Summaries:
{{#each departments}}
- Department ID: {{{departmentId}}}
- Department Name: {{{departmentName}}}
- Average Attendance: {{averageAttendancePercentage}}%
- Total Courses: {{totalCourses}}
- At-Risk Students Count: {{atRiskStudentsCount}}
{{/each}}

### Course Summaries:
{{#each courses}}
- Course ID: {{{courseId}}}
- Course Name: {{{courseName}}}
- Department: {{{departmentName}}}
- Teacher: {{{teacherName}}}
- Average Attendance: {{averageAttendancePercentage}}%
- Total Students Enrolled: {{totalStudentsEnrolled}}
- At-Risk Students Count: {{atRiskStudentsCount}}
{{/each}}

### Individual Student Attendance (Focus on potentially at-risk students):
{{#each students}}
- Student ID: {{{studentId}}}
- Student Name: {{{studentName}}}
- Department: {{{departmentName}}}
- Course: {{{courseName}}}
- Attendance Percentage: {{attendancePercentage}}%
{{/each}}


Based on the provided data, generate the following:

1.  **overallSummary**: A concise paragraph summarizing the attendance performance across the entire institution. Highlight any significant overall trends (positive or negative).
2.  **departmentInsights**: For each department, provide a paragraph summarizing its attendance performance. Point out strong-performing departments, departments struggling, and specific trends or issues. Mention the number of at-risk students if notable.
3.  **courseInsights**: For each course, provide a paragraph summarizing its attendance performance. Identify courses with particularly high or low attendance, and comment on potential reasons or impacts.
4.  **atRiskStudentsReport**: For each student whose attendance is below or near the {{atRiskThreshold}}% in any course, provide their details and a brief, specific recommendation to address their situation.

Ensure all summaries are clear, professional, and directly actionable for an administrator.`,
});

const adminDepartmentAttendanceSummaryFlow = ai.defineFlow(
  {
    name: 'adminDepartmentAttendanceSummaryFlow',
    inputSchema: AdminDepartmentAttendanceSummaryInputSchema,
    outputSchema: AdminDepartmentAttendanceSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await attendanceSummaryPrompt(input);
    return output!;
  },
);
