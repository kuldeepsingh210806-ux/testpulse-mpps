"use client";

import { useMppsStore } from '@/hooks/use-mpps-store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  LogOut, 
  ClipboardList, 
  Plus, 
  Trash2, 
  FileText, 
  Users, 
  Clock, 
  GraduationCap, 
  LayoutDashboard, 
  FileDown, 
  UserCheck, 
  Search,
  BookOpen,
  Phone,
  Share2
} from 'lucide-react';
import Link from 'next/link';
import { SchoolLogo } from '@/components/school-logo';
import { Test } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function TeacherDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const { tests, attempts, currentUser, registeredStudents, deleteTest, deleteStudent, logout, isLoaded } = useMppsStore();
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    if (isLoaded && (!currentUser || currentUser.role !== 'teacher')) {
      router.push('/teacher/login');
    }
  }, [isLoaded, currentUser, router]);

  if (!isLoaded || !currentUser || currentUser.role !== 'teacher') return null;

  const getStats = (testId: string) => {
    const testAttempts = attempts.filter(a => a.testId === testId);
    return {
      count: testAttempts.length,
      avg: testAttempts.length ? Math.round(testAttempts.reduce((acc, a) => acc + (a.score / a.totalQuestions), 0) / testAttempts.length * 100) : 0
    };
  };

  const handleShareLink = (testTitle: string) => {
    if (typeof window === 'undefined') return;
    const baseUrl = window.location.origin;
    const shareUrl = `${baseUrl}/student/register`;
    const message = `*MP Public School Examination*\n\nTest: ${testTitle}\nAccess Link: ${shareUrl}\n\nPlease log in using your SR Number and Password to begin.`;
    
    navigator.clipboard.writeText(message).then(() => {
      toast({
        title: "Link Copied!",
        description: "Examination details and access link copied to clipboard.",
      });
    });
  };

  const filteredStudents = registeredStudents.filter(s => 
    s.fullName.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.srNumber.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const renderTestList = (testList: Test[]) => {
    if (testList.length === 0) {
      return (
        <div className="text-center py-20 bg-card rounded-2xl border-2 border-dashed border-muted">
          <ClipboardList className="w-16 h-16 mx-auto mb-4 text-muted" />
          <h4 className="text-xl font-headline font-semibold">No examinations found.</h4>
          <p className="text-muted-foreground mb-6">Start by creating your first MCQ test for this category.</p>
          <Link href="/teacher/test/create">
            <Button>Create Test</Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {testList.map(test => {
          const { count, avg } = getStats(test.id);
          return (
            <Card key={test.id} className="hover:shadow-md transition-shadow group border-l-4 border-l-primary">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row items-center justify-between p-6 gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-xl font-bold text-primary group-hover:text-accent transition-colors">{test.title}</h4>
                      <Badge variant="outline" className="bg-primary/5">{test.assignedClass}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {test.durationMinutes}m</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {count} submissions</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {avg}% avg score</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-green-600 text-green-600 hover:bg-green-50"
                      onClick={() => handleShareLink(test.title)}
                    >
                      <Share2 className="w-4 h-4 mr-1" />
                      Share Link
                    </Button>
                    <Link href={`/teacher/print/${test.id}`}>
                      <Button variant="outline" size="sm" className="border-accent text-accent hover:bg-accent/10">
                        <FileDown className="w-4 h-4 mr-1" />
                        Export PDF
                      </Button>
                    </Link>
                    <Link href={`/teacher/reports/${test.id}`}>
                      <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary/10">
                        <FileText className="w-4 h-4 mr-1" />
                        Reports
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        if (confirm("Delete this test? All related student attempts will be lost.")) {
                          deleteTest(test.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-primary text-primary-foreground p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SchoolLogo className="w-10 h-10 border-white/20" />
            <h1 className="text-2xl font-headline font-bold">Faculty Examination Manager</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm hidden sm:inline opacity-80">Welcome, {currentUser.fullName}</span>
            <Button variant="ghost" className="text-primary-foreground hover:bg-white/10" onClick={() => { logout(); router.push('/'); }}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        <Tabs defaultValue="exams" className="w-full">
          <div className="mb-8 border-b">
            <TabsList className="bg-transparent h-auto p-0 gap-8">
              <TabsTrigger 
                value="exams" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 pb-4 text-xl font-headline font-bold"
              >
                <LayoutDashboard className="w-5 h-5 mr-2" />
                Examination Dashboard
              </TabsTrigger>
              <TabsTrigger 
                value="students" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 pb-4 text-xl font-headline font-bold"
              >
                <Users className="w-5 h-5 mr-2" />
                Registered Students
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="exams" className="mt-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-headline font-bold text-primary">Manage Exams</h2>
                <p className="text-muted-foreground">Oversee tests for Class 10 and 12 students.</p>
              </div>
              <Link href="/teacher/test/create">
                <Button className="bg-accent hover:bg-accent/90 text-white font-bold h-12 shadow-md">
                  <Plus className="w-5 h-5 mr-2" />
                  Create New Test
                </Button>
              </Link>
            </div>

            <Tabs defaultValue="all" className="w-full">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <TabsList className="bg-muted/50 w-full md:w-auto">
                  <TabsTrigger value="all" className="flex-1 md:px-8">All Sections</TabsTrigger>
                  <TabsTrigger value="10" className="flex-1 md:px-8">Class 10</TabsTrigger>
                  <TabsTrigger value="12" className="flex-1 md:px-8">Class 12</TabsTrigger>
                </TabsList>
                <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>Total Tests: {tests.length}</span>
                  </div>
                </div>
              </div>

              <TabsContent value="all" className="space-y-4">
                {renderTestList(tests)}
              </TabsContent>
              <TabsContent value="10" className="space-y-4">
                {renderTestList(tests.filter(t => t.assignedClass.startsWith('10')))}
              </TabsContent>
              <TabsContent value="12" className="space-y-4">
                {renderTestList(tests.filter(t => t.assignedClass.startsWith('12')))}
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="students" className="mt-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-headline font-bold text-primary">Student Directory</h2>
                <p className="text-muted-foreground">List of all students registered on the platform.</p>
              </div>
              <div className="bg-primary/5 px-6 py-2 rounded-xl border border-primary/20">
                <div className="text-xs text-muted-foreground uppercase font-bold">Total Enrollment</div>
                <div className="text-2xl font-headline font-bold text-primary">{registeredStudents.length}</div>
              </div>
            </div>

            <Card className="shadow-xl">
              <CardHeader className="bg-muted/10 border-b">
                <div className="flex items-center gap-4">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search students by name or SR number..." 
                      className="pl-10"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead>SR Number</TableHead>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Class Section</TableHead>
                      <TableHead>WhatsApp No.</TableHead>
                      <TableHead>Total Tests</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-20 text-muted-foreground">
                          {studentSearch ? "No students match your search." : "No students have registered yet."}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStudents.map(student => {
                        const studentAttempts = attempts.filter(a => a.studentSr === student.srNumber);
                        return (
                          <TableRow key={student.srNumber}>
                            <TableCell className="font-mono font-bold">{student.srNumber}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <UserCheck className="w-4 h-4 text-accent" />
                                <span className="font-medium">{student.fullName}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{student.className}</Badge>
                            </TableCell>
                            <TableCell>
                              {student.whatsappNumber ? (
                                <div className="flex items-center gap-1.5 text-xs">
                                  <Phone className="w-3 h-3 text-green-600" />
                                  {student.whatsappNumber}
                                </div>
                              ) : (
                                <span className="text-muted-foreground italic text-xs">N/A</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className="font-bold text-primary">{studentAttempts.length}</span>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() => {
                                  if (confirm(`Remove student ${student.fullName} from registry? All their examination attempts will be permanently deleted.`)) {
                                    deleteStudent(student.srNumber);
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Remove
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}