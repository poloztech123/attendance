'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getCoursesForTeacher, getStudentsForCourse, getAttendanceForStudentInCourse, AT_RISK_THRESHOLD, getTeacherById } from '@/lib/helpers';
import type { Course } from '@/lib/types';
import Link from 'next/link';
import { useState } from 'react';
import { getTeacherAttendanceInsights } from '@/ai/flows/teacher-attendance-insights-flow';
import type { TeacherAttendanceInsightsOutput } from '@/ai/flows/teacher-attendance-insights-flow';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';


const InsightsTab = ({ teacherId }: { teacherId: string }) => {
    const [loading, setLoading] = useState(false);
    const [insights, setInsights] = useState<TeacherAttendanceInsightsOutput | null>(null);
    const { toast } = useToast();
    const courses = getCoursesForTeacher(teacherId);
    const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');

    const generateInsights = async () => {
        if (!selectedCourseId) {
            toast({ title: 'Please select a course.', variant: 'destructive' });
            return;
        }
        setLoading(true);
        setInsights(null);

        try {
            const studentsInCourse = getStudentsForCourse(selectedCourseId).map(student => {
                const attendance = getAttendanceForStudentInCourse(student.id, selectedCourseId);
                return {
                    studentId: student.id,
                    name: student.name,
                    department: student.departmentId,
                    totalClassesHeld: attendance.total,
                    classesAttended: attendance.attended,
                }
            });

            const teacher = getTeacherById(teacherId);

            const result = await getTeacherAttendanceInsights({
                teacherName: teacher?.name || 'Teacher',
                students: studentsInCourse,
            });
            setInsights(result);
        } catch (error) {
            console.error("Failed to generate teacher insights:", error);
            toast({
                title: 'Error',
                description: 'Failed to generate AI insights. Please try again.',
                variant: 'destructive',
            });
        }
        setLoading(false);
    };

    return (
         <Card>
            <CardHeader>
                <CardTitle>AI-Powered Student Insights</CardTitle>
                <CardDescription>Get AI-generated insights about student attendance for a selected course.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-4 items-center">
                    <select
                        value={selectedCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="" disabled>Select a course</option>
                        {courses.map(course => (
                            <option key={course.id} value={course.id}>{course.name}</option>
                        ))}
                    </select>
                    <Button onClick={generateInsights} disabled={loading || !selectedCourseId}>
                        {loading ? 'Generating...' : 'Generate Insights'}
                    </Button>
                </div>
                {loading && <Skeleton className="h-48 w-full" />}
                {insights && (
                    <div className="space-y-6 pt-4">
                        <div>
                            <h3 className="font-headline text-lg font-semibold">Overall Summary</h3>
                            <p className="text-muted-foreground">{insights.overallSummary}</p>
                        </div>
                         <div>
                            <h3 className="font-headline text-lg font-semibold">Key Trends</h3>
                            <ul className="list-disc list-inside text-muted-foreground">
                                {insights.keyTrends.map((trend, i) => <li key={i}>{trend}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-headline text-lg font-semibold">At-Risk Students</h3>
                            <div className="space-y-2">
                               {insights.atRiskStudents.length > 0 ? insights.atRiskStudents.map(student => (
                                    <div key={student.studentId} className="p-3 border rounded-lg">
                                        <p className="font-semibold">{student.name}</p>
                                        <p className="text-sm">Attendance: <span className="font-bold text-destructive">{student.attendancePercentage}%</span></p>
                                        <p className="text-sm text-muted-foreground">{student.reason}</p>
                                        <p className="text-sm mt-1">
                                            <span className="font-medium">Recommendation: </span>
                                            <span className="text-primary">{student.recommendation}</span>
                                        </p>
                                    </div>
                                )) : <p className="text-muted-foreground">No students are currently at-risk.</p>}
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};


export default function TeacherDashboard() {
  const { user } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  if (!user || user.role !== 'teacher') {
    return <p>You are not authorized to view this page.</p>;
  }

  const courses = getCoursesForTeacher(user.id);
  const studentsInCourse = selectedCourse ? getStudentsForCourse(selectedCourse.id) : [];

  return (
    <>
      <DashboardHeader
        title="Teacher Dashboard"
        description={`Welcome back, ${user.name}`}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs defaultValue="dashboard">
            <TabsList>
                <TabsTrigger value="dashboard">My Courses</TabsTrigger>
                <TabsTrigger value="insights">AI Insights</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                    <Card key={course.id} className="cursor-pointer hover:border-primary" onClick={() => setSelectedCourse(course)}>
                    <CardHeader>
                        <CardTitle>{course.name}</CardTitle>
                        <CardDescription>{getStudentsForCourse(course.id).length} students enrolled</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href={`/teacher/session/${course.id}`}>
                        <Button className="w-full">Start Attendance Session</Button>
                        </Link>
                    </CardContent>
                    </Card>
                ))}
                </div>

                {selectedCourse && (
                <Card className="mt-8">
                    <CardHeader>
                    <CardTitle>Attendance for {selectedCourse.name}</CardTitle>
                    <CardDescription>Overview of student attendance in this course.</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Attendance Percentage</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {studentsInCourse.map((student) => {
                            const { percentage } = getAttendanceForStudentInCourse(student.id, selectedCourse.id);
                            return (
                            <TableRow key={student.id}>
                                <TableCell>{student.name}</TableCell>
                                <TableCell>
                                <div className="flex items-center gap-2">
                                    <Progress value={percentage} className="w-32" />
                                    <span>{percentage}%</span>
                                </div>
                                </TableCell>
                                <TableCell>
                                <Badge variant={percentage < AT_RISK_THRESHOLD ? 'destructive' : 'secondary'}>
                                    {percentage < AT_RISK_THRESHOLD ? 'At Risk' : 'Good'}
                                </Badge>
                                </TableCell>
                            </TableRow>
                            );
                        })}
                        </TableBody>
                    </Table>
                    </CardContent>
                </Card>
                )}
            </TabsContent>
             <TabsContent value="insights">
                <InsightsTab teacherId={user.id} />
            </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
