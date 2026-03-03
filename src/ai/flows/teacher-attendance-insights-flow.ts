'use server';
/**
 * @fileOverview An AI agent that provides intelligent insights to teachers regarding student attendance.
 *
 * - getTeacherAttendanceInsights - A function that handles the generation of attendance insights for teachers.
 * - TeacherAttendanceInsightsInput - The input type for the getTeacherAttendanceInsights function.
 * - TeacherAttendanceInsightsOutput - The return type for the getTeacherAttendanceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TeacherAttendanceInsightsInputSchema = z.object({
  teacherName: z.string().describe("The name of the teacher requesting the insights."),
  students: z.array(
    z.object({
      studentId: z.string().describe('The unique identifier for the student.'),
      name: z.string().describe('The name of the student.'),
      department: z.string().describe('The department the student belongs to.'),
      totalClassesHeld: z.number().int().positive().describe('The total number of classes held for this student in a course.'),
      classesAttended: z.number().int().min(0).describe('The number of classes the student has attended.'),
      attendancePercentage: z.number().min(0).max(100).describe('The calculated attendance percentage for the student.'),
    })
  ).describe('An array of students with their attendance data.'),
});
export type TeacherAttendanceInsightsInput = z.infer<typeof TeacherAttendanceInsightsInputSchema>;

const TeacherAttendanceInsightsOutputSchema = z.object({
  overallSummary: z.string().describe('A high-level summary of the attendance insights.'),
  atRiskStudents: z.array(
    z.object({
      studentId: z.string().describe('The ID of the at-risk student.'),
      name: z.string().describe('The name of the at-risk student.'),
      attendancePercentage: z.number().min(0).max(100).describe('The attendance percentage for this student.'),
      reason: z.string().describe('A brief explanation why this student is considered at-risk.'),
      recommendation: z.string().describe('Actionable advice for the teacher regarding this student.'),
    })
  ).describe('A list of students identified as at-risk due to low attendance.'),
  keyTrends: z.array(z.string()).describe('Identified trends or patterns in attendance across the student group.'),
});
export type TeacherAttendanceInsightsOutput = z.infer<typeof TeacherAttendanceInsightsOutputSchema>;

export async function getTeacherAttendanceInsights(input: TeacherAttendanceInsightsInput): Promise<TeacherAttendanceInsightsOutput> {
  return teacherAttendanceInsightsFlow(input);
}

const teacherAttendanceInsightsPrompt = ai.definePrompt({
  name: 'teacherAttendanceInsightsPrompt',
  input: {schema: TeacherAttendanceInsightsInputSchema},
  output: {schema: TeacherAttendanceInsightsOutputSchema},
  prompt: `You are an intelligent AI assistant for teachers, specializing in student attendance analysis.
Your goal is to provide {{teacherName}} with actionable insights into student attendance, particularly identifying students who are at-risk due to low attendance.

Analyze the following student attendance data. Assume a student is 'at-risk' if their attendance falls below 75%.

Student Attendance Data:
{{#each students}}
- Student ID: {{{studentId}}}
  Name: {{{name}}}
  Department: {{{department}}}
  Total Classes Held: {{{totalClassesHeld}}}
  Classes Attended: {{{classesAttended}}}
  Attendance Percentage: {{attendancePercentage}}%
{{/each}}

Based on this data, provide:
1. An 'overallSummary' of the attendance, highlighting any general observations.
2. A list of 'atRiskStudents' including their student ID, name, calculated attendance percentage, a 'reason' why they are at-risk (e.g., 'consistently low attendance'), and a 'recommendation' for the teacher (e.g., 'consider reaching out to the student or their advisor').
3. Any 'keyTrends' you observe across the student group (e.g., 'students in Department X show lower attendance').`,
});

const teacherAttendanceInsightsFlow = ai.defineFlow(
  {
    name: 'teacherAttendanceInsightsFlow',
    inputSchema: TeacherAttendanceInsightsInputSchema,
    outputSchema: TeacherAttendanceInsightsOutputSchema,
  },
  async (input) => {
    const {output} = await teacherAttendanceInsightsPrompt(input);
    return output!;
  }
);
