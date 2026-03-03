'use client';

import { DashboardHeader } from '@/components/dashboard-header';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getCoursesForTeacher, getStudentsForCourse, getAttendanceForStudentInCourse, AT_RISK_THRESHOLD, getTeacherById, getCourseUnitsForCourse, addCourseUnit, deleteCourseUnit, getAllDepartments, addCourse } from '@/lib/helpers';
import type { Course, CourseUnit } from '@/lib/types';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { getTeacherAttendanceInsights } from '@/ai/flows/teacher-attendance-insights-flow';
import type { TeacherAttendanceInsightsOutput } from '@/ai/flows/teacher-attendance-insights-flow';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Trash2 } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';


const InsightsTab = ({ teacherId }: { teacherId: string }) => {
    const [loading, setLoading] = useState(false);
    const [insights, setInsights] = useState<TeacherAttendanceInsightsOutput | null>(null);
    const { toast } = useToast();
    const courses = getCoursesForTeacher(teacherId);
    const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');

    const generateInsights = async () => {
        if (!selectedCourseId) {
            toast({ title: 'Please select a course unit.', variant: 'destructive' });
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
                    attendancePercentage: attendance.percentage,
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
                <CardDescription>Get AI-generated insights about student attendance for a selected course unit.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-4 items-center">
                    <select
                        value={selectedCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="" disabled>Select a course unit</option>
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

const AddCourseUnitForm = ({ courseId, onUnitAdded }: { courseId: string, onUnitAdded: () => void }) => {
    const [title, setTitle] = useState('');
    const [classLocation, setClassLocation] = useState('');
    const [time, setTime] = useState('');
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !classLocation || !time) {
            toast({ title: "Please fill all fields.", variant: "destructive" });
            return;
        }
        addCourseUnit({ courseId, title, classLocation, time });
        toast({ title: "Course unit added successfully." });
        onUnitAdded();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
                <Label htmlFor="title">Unit Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Introduction to Algorithms" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="classLocation">Class/Location</Label>
                <Input id="classLocation" value={classLocation} onChange={(e) => setClassLocation(e.target.value)} placeholder="e.g., Room 101" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input id="time" value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g., Mon 10:00 AM" />
            </div>
            <DialogFooter>
                 <Button type="submit">Add Unit</Button>
            </DialogFooter>
        </form>
    )
}

const CourseUnitsManager = ({ course }: { course: Course }) => {
    const [units, setUnits] = useState<CourseUnit[]>(() => getCourseUnitsForCourse(course.id));
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const refreshUnits = () => {
        setUnits(getCourseUnitsForCourse(course.id));
    }

    const handleUnitAdded = () => {
        refreshUnits();
        setIsFormOpen(false);
    }
    
    const handleDelete = (unitId: string) => {
        deleteCourseUnit(unitId);
        toast({ title: "Course unit deleted." });
        refreshUnits();
    }
    
    React.useEffect(() => {
        refreshUnits();
    }, [course.id]);

    return (
        <Card className="mt-8">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Course Units for {course.name}</CardTitle>
                    <CardDescription>Manage lectures and topics for this course unit.</CardDescription>
                </div>
                 <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Unit</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Course Unit</DialogTitle>
                        </DialogHeader>
                        <AddCourseUnitForm courseId={course.id} onUnitAdded={handleUnitAdded} />
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Unit Title</TableHead>
                            <TableHead>Class</TableHead>
                            <TableHead>Time</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {units.length > 0 ? units.map((unit) => (
                            <TableRow key={unit.id}>
                                <TableCell className="font-medium">{unit.title}</TableCell>
                                <TableCell>{unit.classLocation}</TableCell>
                                <TableCell>{unit.time}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(unit.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24">No course units found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

const AddCourseDialog = ({ teacherId, onCourseAdded }: { teacherId: string, onCourseAdded: () => void }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [courseName, setCourseName] = useState('');
    const [departmentId, setDepartmentId] = useState('');
    const { toast } = useToast();
    const allDepartments = getAllDepartments();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!courseName || !departmentId) {
            toast({ title: "Please fill all fields", variant: "destructive" });
            return;
        }
        addCourse({ name: courseName, departmentId, teacherId });
        toast({ title: "Course Unit added successfully!" });
        onCourseAdded();
        setIsOpen(false);
        setCourseName('');
        setDepartmentId('');
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Course Unit</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New Course Unit</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="courseName">Course Unit Name</Label>
                        <Input id="courseName" value={courseName} onChange={e => setCourseName(e.target.value)} placeholder="e.g., Introduction to AI" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <select
                            id="department"
                            value={departmentId}
                            onChange={e => setDepartmentId(e.target.value)}
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="" disabled>Select a department</option>
                            {allDepartments.map(dep => (
                                <option key={dep.id} value={dep.id}>{dep.name}</option>
                            ))}
                        </select>
                    </div>
                    <DialogFooter>
                        <Button type="submit">Add Course Unit</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courses, setCourses] = useState(() => getCoursesForTeacher(user?.id || ''));

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const initialTab = searchParams.get('tab') || 'dashboard';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const refreshCourses = () => {
    if (user) {
      setCourses(getCoursesForTeacher(user.id));
    }
  };
  
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', value);
    router.replace(`${pathname}?${params.toString()}`);
  }

  if (!user || user.role !== 'teacher') {
    return <p>You are not authorized to view this page.</p>;
  }

  const studentsInCourse = selectedCourse ? getStudentsForCourse(selectedCourse.id) : [];

  return (
    <>
      <DashboardHeader
        title="Teacher Dashboard"
        description={`Welcome back, ${user.name}`}
      />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList>
                <TabsTrigger value="dashboard">My Course Units</TabsTrigger>
                <TabsTrigger value="insights">AI Insights</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-headline text-2xl font-semibold">My Course Units</h2>
                    <AddCourseDialog teacherId={user.id} onCourseAdded={refreshCourses} />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                    <Card key={course.id} className="cursor-pointer hover:border-primary flex flex-col">
                      <div onClick={() => setSelectedCourse(course)} className="flex-grow">
                        <CardHeader>
                            <CardTitle>{course.name}</CardTitle>
                            <CardDescription>{getStudentsForCourse(course.id).length} students enrolled</CardDescription>
                        </CardHeader>
                      </div>
                      <CardContent>
                          <Link href={`/teacher/session/${course.id}`}>
                          <Button className="w-full">Take Attendance</Button>
                          </Link>
                      </CardContent>
                    </Card>
                ))}
                </div>

                {selectedCourse && (
                    <>
                        <Card className="mt-8">
                            <CardHeader>
                            <CardTitle>Attendance for {selectedCourse.name}</CardTitle>
                            <CardDescription>Overview of student attendance in this course unit.</CardDescription>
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
                        <CourseUnitsManager course={selectedCourse} />
                    </>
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
