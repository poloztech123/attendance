'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { getCourseById, getStudentsForCourse, addAttendanceRecords } from '@/lib/helpers';
import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

type AttendanceState = Record<string, boolean>;

export default function AttendanceSessionPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const courseId = params.courseId as string;
  const course = getCourseById(courseId);
  const students = getStudentsForCourse(courseId);

  const initialAttendance: AttendanceState = students.reduce((acc, student) => {
    acc[student.id] = true; // Default to present
    return acc;
  }, {} as AttendanceState);

  const [attendance, setAttendance] = useState<AttendanceState>(initialAttendance);

  const handleAttendanceChange = (studentId: string, isPresent: boolean) => {
    setAttendance((prev) => ({ ...prev, [studentId]: isPresent }));
  };

  const handleSubmit = () => {
    addAttendanceRecords(courseId, attendance);
    const presentCount = Object.values(attendance).filter(Boolean).length;
    const absentCount = students.length - presentCount;
    toast({
      title: 'Attendance Submitted',
      description: `${presentCount} students marked present, ${absentCount} marked absent.`,
    });
    router.push('/teacher');
  };

  if (!course) {
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">Course not found.</h1>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Live Attendance Session" description={course.name} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Button variant="outline" size="sm" className="w-fit" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
            <CardDescription>Check the box for each student who is present.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Present</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="text-center">
                      <Checkbox
                        checked={attendance[student.id]}
                        onCheckedChange={(checked) => handleAttendanceChange(student.id, !!checked)}
                        aria-label={`Mark ${student.name} as present`}
                        className="h-5 w-5"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.email}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Button className="mt-6 w-full" onClick={handleSubmit}>
              Submit Attendance
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
