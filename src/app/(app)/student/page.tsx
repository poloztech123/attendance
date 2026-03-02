'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { getCoursesForStudent, getAttendanceForStudentInCourse, getTeacherById, AT_RISK_THRESHOLD } from '@/lib/helpers';
import { Badge } from '@/components/ui/badge';

export default function StudentDashboard() {
  const { user } = useAuth();

  if (!user || user.role !== 'student') {
    return <p>You are not authorized to view this page.</p>;
  }

  const courses = getCoursesForStudent(user.id);

  return (
    <>
      <DashboardHeader
        title="Student Dashboard"
        description={`Welcome, ${user.name}`}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <h2 className="font-headline text-2xl font-semibold">My Courses</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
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
      </main>
    </>
  );
}
