'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, BookOpen } from 'lucide-react';
import { getCoursesForStudent, getAttendanceForStudentInCourse, getTeacherById, AT_RISK_THRESHOLD, getUnenrolledCoursesForStudent, enrollStudentInCourse } from '@/lib/helpers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import React, { useState } from 'react';
import type { Course } from '@/lib/types';


const CourseRegistration = ({ studentId, onCourseRegistered }: { studentId: string, onCourseRegistered: () => void }) => {
    const unenrolledCourses = getUnenrolledCoursesForStudent(studentId);
    const { toast } = useToast();

    const handleRegister = (courseId: string) => {
        enrollStudentInCourse(studentId, courseId);
        onCourseRegistered();
        toast({
            title: "Registration Successful",
            description: "You have been enrolled in the course unit.",
        });
    }

    return (
        <div className="mt-10">
            <h2 className="font-headline text-2xl font-semibold mb-4">Register for Course Units</h2>
            {unenrolledCourses.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {unenrolledCourses.map((course) => (
                        <Card key={course.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle>{course.name}</CardTitle>
                                <CardDescription>Taught by {getTeacherById(course.teacherId)?.name || 'N/A'}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow flex items-end">
                                <Button className="w-full" onClick={() => handleRegister(course.id)}>Register</Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">No New Course Units</h3>
                    <p className="mt-1 text-sm text-gray-500">You are already enrolled in all available course units.</p>
                </div>
            )}
        </div>
    )
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  // We use a state variable that can be re-triggered
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>(() => user ? getCoursesForStudent(user.id) : []);

  const handleCourseRegistered = () => {
    if (user) {
        setEnrolledCourses(getCoursesForStudent(user.id));
    }
  }

  if (!user || user.role !== 'student') {
    return <p>You are not authorized to view this page.</p>;
  }

  return (
    <>
      <DashboardHeader
        title="Student Dashboard"
        description={`Welcome, ${user.name}`}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <h2 className="font-headline text-2xl font-semibold">My Course Units</h2>
        {enrolledCourses.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {enrolledCourses.map((course) => {
                const { attended, total, percentage } = getAttendanceForStudentInCourse(user.id, course.id);
                const teacher = getTeacherById(course.teacherId);
                const isAtRisk = percentage < AT_RISK_THRESHOLD;

                return (
                <Card key={course.id} className={isAtRisk ? 'border-destructive' : ''}>
                    <CardHeader>
                    <CardTitle>{course.name}</CardTitle>
                    <CardDescription>Taught by {teacher?.name || 'N/A'}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">Attendance</span>
                        <Badge variant={isAtRisk ? "destructive" : "default"}>{percentage}%</Badge>
                        </div>
                        <Progress value={percentage} aria-label={`${percentage}% attendance`} />
                        <p className="text-sm text-muted-foreground mt-1">
                        {attended} of {total} classes attended.
                        </p>
                    </div>
                    {isAtRisk && (
                        <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Low Attendance Warning</AlertTitle>
                        <AlertDescription>
                            Your attendance is below {AT_RISK_THRESHOLD}%. Please consult with your teacher.
                        </AlertDescription>
                        </Alert>
                    )}
                    </CardContent>
                </Card>
                );
            })}
            </div>
        ) : (
             <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <h3 className="mt-2 text-sm font-semibold text-gray-900">No Course Units Yet</h3>
                <p className="mt-1 text-sm text-gray-500">You are not enrolled in any course units. Register for one below.</p>
            </div>
        )}
        <CourseRegistration studentId={user.id} onCourseRegistered={handleCourseRegistered} />
      </main>
    </>
  );
}
