'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getCourseById, getStudentByRegNumber, addSingleAttendanceRecord, getDepartmentById } from '@/lib/helpers';
import type { Student } from '@/lib/types';
import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';

export default function AttendanceSessionPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const courseId = params.courseId as string;
  const course = getCourseById(courseId);

  const [regNumber, setRegNumber] = useState('');
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedStudents, setSubmittedStudents] = useState<Student[]>([]);

  const handleRegNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRegNumber = e.target.value;
    setRegNumber(newRegNumber);
    setError('');
    if (newRegNumber.trim() === '') {
      setFoundStudent(null);
      return;
    }
    const student = getStudentByRegNumber(newRegNumber);
    if (student) {
      setFoundStudent(student);
    } else {
      setFoundStudent(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundStudent) {
      setError('Student not found. Please enter a valid registration number.');
      return;
    }

    addSingleAttendanceRecord({
        courseId,
        studentId: foundStudent.id,
        status: 'present'
    });

    toast({
      title: 'Attendance Submitted',
      description: `${foundStudent.name} marked as present.`,
    });

    setSubmittedStudents(prev => [foundStudent, ...prev]);

    // Reset for next entry
    setRegNumber('');
    setFoundStudent(null);
    setError('');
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
      <DashboardHeader title="Manual Attendance Entry" description={course.name} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Button variant="outline" size="sm" className="w-fit" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <div className="grid gap-8 lg:grid-cols-2">
            <Card>
            <CardHeader>
                <CardTitle>Log Student Attendance</CardTitle>
                <CardDescription>Enter a student's registration number to log their attendance for today.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="regNumber">Registration Number</Label>
                    <Input
                    id="regNumber"
                    placeholder="e.g., S21B01/001"
                    value={regNumber}
                    onChange={handleRegNumberChange}
                    required
                    autoComplete='off'
                    />
                </div>

                {foundStudent && (
                    <Card className="bg-muted p-4 space-y-1">
                    <p className="font-semibold text-base">{foundStudent.name}</p>
                    <p className="text-sm text-muted-foreground">Reg. Number: {foundStudent.regNumber}</p>
                    <p className="text-sm text-muted-foreground">Semester: {foundStudent.semester}</p>
                    <p className="text-sm text-muted-foreground">Year: {Math.ceil(foundStudent.semester / 2)}</p>
                    <p className="text-sm text-muted-foreground">Department: {getDepartmentById(foundStudent.departmentId)?.name || 'N/A'}</p>
                    </Card>
                )}
                
                {error && <p className="text-sm text-destructive">{error}</p>}

                <Button className="w-full" type="submit" disabled={!foundStudent || isLoading}>
                    Submit Attendance
                </Button>
                </form>
            </CardContent>
            </Card>

            <Card>
                <CardHeader>
                <CardTitle>Today's Submitted Attendance</CardTitle>
                <CardDescription>Students marked present in this session.</CardDescription>
                </CardHeader>
                <CardContent>
                {submittedStudents.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {submittedStudents.map((student) => (
                            <div key={student.id} className="flex items-center justify-between p-3 rounded-md border">
                                <div>
                                    <p className="font-medium">{student.name}</p>
                                    <p className="text-sm text-muted-foreground">{student.regNumber}</p>
                                </div>
                                <Badge variant="secondary">Present</Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        <p>No attendance submitted yet in this session.</p>
                    </div>
                )}
                </CardContent>
            </Card>
        </div>
      </main>
    </>
  );
}
