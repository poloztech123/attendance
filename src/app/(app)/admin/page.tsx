'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { departments, students, teachers, courses, attendanceRecords } from '@/lib/data';
import { getDepartmentById, getTeacherById, getStudentById, getCourseById } from '@/lib/helpers';
import { GraduationCap, Users, Book, Building } from 'lucide-react';
import { adminDepartmentAttendanceSummary } from '@/ai/flows/admin-department-attendance-summary-flow';
import { useState, useMemo, useEffect } from 'react';
import type { AdminDepartmentAttendanceSummaryOutput } from '@/ai/flows/admin-department-attendance-summary-flow';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getAttendanceForCourse, getStudentsForCourse, AT_RISK_THRESHOLD, getDepartmentAttendance } from '@/lib/helpers';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const StatsCard = ({ title, value, icon: Icon }: { title: string, value: string | number, icon: React.ElementType }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

const InsightsTab = () => {
    const [loading, setLoading] = useState(false);
    const [insights, setInsights] = useState<AdminDepartmentAttendanceSummaryOutput | null>(null);
    const { toast } = useToast();

    const generateInsights = async () => {
        setLoading(true);
        try {
            const departmentSummaries = departments.map(d => {
                const deptCourses = courses.filter(c => c.departmentId === d.id);
                const deptStudents = students.filter(s => s.departmentId === d.id);
                const atRiskStudents = deptStudents.filter(s => {
                    const studentCourses = getStudentsForCourse(s.id);
                    return studentCourses.some(sc => getAttendanceForCourse(sc.id).percentage < AT_RISK_THRESHOLD);
                });
                return {
                    departmentId: d.id,
                    departmentName: d.name,
                    averageAttendancePercentage: getDepartmentAttendance(d.id).percentage,
                    totalCourses: deptCourses.length,
                    atRiskStudentsCount: atRiskStudents.length,
                }
            });

            const courseSummaries = courses.map(c => {
                const courseStudents = getStudentsForCourse(c.id);
                const atRiskCount = courseStudents.filter(s => getAttendanceForCourse(c.id).percentage < AT_RISK_THRESHOLD).length;
                return {
                    courseId: c.id,
                    courseName: c.name,
                    departmentName: getDepartmentById(c.departmentId)?.name || 'N/A',
                    teacherName: getTeacherById(c.teacherId)?.name || 'N/A',
                    averageAttendancePercentage: getAttendanceForCourse(c.id).percentage,
                    totalStudentsEnrolled: courseStudents.length,
                    atRiskStudentsCount: atRiskCount,
                }
            });

            const studentSummaries = students.flatMap(s => {
                const studentCourses = courses.filter(c => getStudentsForCourse(c.id).some(st => st.id === s.id));
                return studentCourses.map(sc => ({
                    studentId: s.id,
                    studentName: s.name,
                    departmentName: getDepartmentById(s.departmentId)?.name || 'N/A',
                    courseName: sc.name,
                    attendancePercentage: getAttendanceForCourse(sc.id).percentage,
                }));
            });

            const result = await adminDepartmentAttendanceSummary({
                departments: departmentSummaries,
                courses: courseSummaries,
                students: studentSummaries,
                atRiskThreshold: AT_RISK_THRESHOLD,
            });
            setInsights(result);
        } catch (error) {
            console.error("Failed to generate insights:", error);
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
                <CardTitle>AI-Powered Attendance Insights</CardTitle>
                <p className="text-muted-foreground">Generate intelligent summaries and identify trends across departments and courses.</p>
            </CardHeader>
            <CardContent>
                {loading ? (
                     <div className="space-y-4">
                        <Skeleton className="h-8 w-1/2" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-40 w-full" />
                     </div>
                ) : insights ? (
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-headline text-lg font-semibold">Overall Summary</h3>
                            <p className="text-muted-foreground">{insights.overallSummary}</p>
                        </div>
                        <div>
                            <h3 className="font-headline text-lg font-semibold">Department Insights</h3>
                            <div className="space-y-4">
                                {insights.departmentInsights.map(d => (
                                    <div key={d.departmentId}>
                                        <h4 className="font-semibold">{d.departmentName}</h4>
                                        <p className="text-sm text-muted-foreground">{d.summary}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="font-headline text-lg font-semibold">At-Risk Students Report</h3>
                             <div className="space-y-2">
                                {insights.atRiskStudentsReport.map(s => (
                                     <div key={s.studentId + s.courseName} className="p-2 border rounded-md">
                                        <p className="font-semibold">{s.studentName} <span className="text-muted-foreground font-normal">in {s.courseName}</span></p>
                                        <p className="text-sm">Attendance: <span className="font-bold text-destructive">{s.attendancePercentage}%</span></p>
                                        <p className="text-sm">Recommendation: <span className="font-medium text-amber-600">{s.recommendation}</span></p>
                                     </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <p className="mb-4">Click the button to generate insights using AI.</p>
                        <Button onClick={generateInsights}>Generate Insights</Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

const AttendanceLogTab = () => {
    const sortedRecords = useMemo(() => [...attendanceRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), []);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Attendance Log</CardTitle>
                <CardDescription>A complete log of all submitted attendance records.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Reg. Number</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Year</TableHead>
                            <TableHead>Semester</TableHead>
                            <TableHead>Course</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedRecords.map((record) => {
                            const student = getStudentById(record.studentId);
                            const course = getCourseById(record.courseId);
                            const department = student ? getDepartmentById(student.departmentId) : null;

                            if (!student || !course) return null;

                            return (
                                <TableRow key={record.id}>
                                    <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{student.name}</TableCell>
                                    <TableCell>{student.regNumber}</TableCell>
                                    <TableCell>{department?.name || 'N/A'}</TableCell>
                                    <TableCell>{Math.ceil(student.semester / 2)}</TableCell>
                                    <TableCell>{student.semester}</TableCell>
                                    <TableCell>{course.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={record.status === 'present' ? 'secondary' : 'destructive'}>
                                            {record.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

export default function AdminDashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const initialTab = searchParams.get('tab') || 'students';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', value);
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <>
      <DashboardHeader
        title="Admin Dashboard"
        description="Oversee and manage all aspects of EduAttend."
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Students" value={students.length} icon={Users} />
          <StatsCard title="Total Teachers" value={teachers.length} icon={GraduationCap} />
          <StatsCard title="Total Departments" value={departments.length} icon={Building} />
          <StatsCard title="Total Courses" value={courses.length} icon={Book} />
        </div>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="teachers">Teachers</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Students</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Reg. Number</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Semester</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.regNumber}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>{getDepartmentById(student.departmentId)?.name || 'N/A'}</TableCell>
                        <TableCell>{student.semester}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="teachers">
            <Card>
              <CardHeader>
                <CardTitle>Teachers</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Department</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell>{teacher.name}</TableCell>
                        <TableCell>{teacher.email}</TableCell>
                        <TableCell>{getDepartmentById(teacher.departmentId)?.name || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="departments">
            <Card>
              <CardHeader>
                <CardTitle>Departments</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Department Name</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departments.map((department) => (
                      <TableRow key={department.id}>
                        <TableCell>{department.name}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>Courses</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Assigned Teacher</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell>{course.name}</TableCell>
                        <TableCell>{getDepartmentById(course.departmentId)?.name || 'N/A'}</TableCell>
                        <TableCell>{getTeacherById(course.teacherId)?.name || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="attendance">
            <AttendanceLogTab />
          </TabsContent>
          <TabsContent value="insights">
            <InsightsTab />
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
