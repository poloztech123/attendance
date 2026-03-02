'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { getCourseById, getStudentByRegNumber, addSingleAttendanceRecord, getDepartmentById } from '@/lib/helpers';
import type { Student, AttendanceStatus } from '@/lib/types';
import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AttendanceSessionPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const courseId = params.courseId as string;
  const course = getCourseById(courseId);

  const [regNumber, setRegNumber] = useState('');
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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
        status
    });

    toast({
      title: 'Attendance Submitted',
      description: `${foundStudent.name} marked as ${status}.`,
    });

    // Reset for next entry
    setRegNumber('');
    setFoundStudent(null);
    setStatus('present');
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
                <Card className="bg-muted p-4">
                  <p className="font-semibold">{foundStudent.name}</p>
                  <p className="text-sm text-muted-foreground">Semester: {foundStudent.semester}</p>
                  <p className="text-sm text-muted-foreground">Department: {getDepartmentById(foundStudent.departmentId)?.name || 'N/A'}</p>
                </Card>
              )}

              <div className="space-y-2">
                <Label>Status</Label>
                <RadioGroup value={status} onValueChange={(value) => setStatus(value as AttendanceStatus)} className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="present" id="present" />
                    <Label htmlFor="present">Present</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="absent" id="absent" />
                    <Label htmlFor="absent">Absent</Label>
                  </div>
                </RadioGroup>
              </div>
              
              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button className="w-full" type="submit" disabled={!foundStudent || isLoading}>
                Submit Attendance
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
