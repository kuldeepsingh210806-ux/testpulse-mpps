"use client";

import { useMppsStore } from '@/hooks/use-mpps-store';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileDown, ArrowLeft, TrendingUp, AlertTriangle, UserCheck, Search, Clock } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';

export default function TestReport() {
  const { id } = useParams();
  const router = useRouter();
  const { tests, attempts, currentUser, isLoaded } = useMppsStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [reportDate, setReportDate] = useState<string>('');

  useEffect(() => {
    if (isLoaded && (!currentUser || currentUser.role !== 'teacher')) {
      router.push('/teacher/login');
    }
  }, [isLoaded, currentUser, router]);

  useEffect(() => {
    setReportDate(new Date().toLocaleDateString());
  }, []);

  const test = tests.find(t => t.id === id);
  const testAttempts = attempts
    .filter(a => a.testId === id)
    .sort((a, b) => (b.score / b.totalQuestions) - (a.score / a.totalQuestions));

  const filteredAttempts = testAttempts.filter(a => 
    a.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.studentSr.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isLoaded || !test || !currentUser || currentUser.role !== 'teacher') return null;

  const handleExportPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-white p-4 shadow-md sticky top-0 z-20 print:hidden">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/teacher/dashboard" className="hover:bg-white/10 p-2 rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-headline font-bold">Activity Analysis</h1>
              <p className="text-xs opacity-80">{test.title}</p>
            </div>
          </div>
          <Button onClick={handleExportPdf} className="bg-accent hover:bg-accent/90 text-white shadow-lg">
            <FileDown className="w-4 h-4 mr-2" />
            Export Combined PDF
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 print:hidden">
          <Card className="bg-primary/5">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase">Submissions</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-headline font-bold text-primary">{testAttempts.length}</div></CardContent>
          </Card>
          <Card className="bg-accent/5">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase">Average Pct</CardTitle></CardHeader>
            <CardContent>
              <div className="text-3xl font-headline font-bold text-accent">
                {testAttempts.length ? Math.round(testAttempts.reduce((acc, a) => acc + (a.score / a.totalQuestions), 0) / testAttempts.length * 100) : 0}%
              </div>
            </CardContent>
          </Card>
          <Card className="bg-amber-50">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase">Tab Switch Alerts</CardTitle></CardHeader>
            <CardContent>
              <div className="text-3xl font-headline font-bold text-amber-600">
                {testAttempts.filter(a => a.tabSwitchCount > 0).length}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-blue-50">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase">Highest Score</CardTitle></CardHeader>
            <CardContent>
              <div className="text-3xl font-headline font-bold text-blue-600">
                {testAttempts.length ? `${testAttempts[0].score}/${testAttempts[0].totalQuestions}` : 'N/A'}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6 flex items-center gap-4 print:hidden">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by student name or SR number..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card className="shadow-xl print:shadow-none print:border-none">
          <CardHeader className="border-b bg-muted/10">
            <CardTitle className="font-headline text-2xl text-primary">Consolidated Result Sheet</CardTitle>
            <CardDescription>{test.title} | {test.assignedClass} | Date: {reportDate || "..."}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[80px]">Rank</TableHead>
                  <TableHead>Student Details</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Percentage</TableHead>
                  <TableHead>Tab Switches</TableHead>
                  <TableHead>Submission Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttempts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-muted-foreground">
                      No results found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAttempts.map((a, idx) => {
                    const pct = Math.round((a.score / a.totalQuestions) * 100);
                    return (
                      <TableRow key={a.id} className={a.tabSwitchCount > 3 ? "bg-destructive/5" : ""}>
                        <TableCell className="font-bold text-lg">
                          {idx === 0 ? <TrendingUp className="w-4 h-4 text-accent inline mr-1" /> : null}
                          #{idx + 1}
                        </TableCell>
                        <TableCell>
                          <div className="font-bold text-primary">{a.studentName}</div>
                          <div className="text-xs text-muted-foreground">SR: {a.studentSr}</div>
                        </TableCell>
                        <TableCell className="font-medium">{a.score} / {a.totalQuestions}</TableCell>
                        <TableCell>
                          <Badge variant={pct >= 75 ? "default" : pct >= 40 ? "secondary" : "destructive"}>
                            {pct}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className={`text-sm flex items-center gap-1.5 ${a.tabSwitchCount > 0 ? (a.tabSwitchCount > 3 ? "text-destructive font-bold" : "text-amber-600 font-semibold") : "text-muted-foreground"}`}>
                              <AlertTriangle className="w-4 h-4" />
                              {a.tabSwitchCount} {a.tabSwitchCount === 1 ? 'Switch' : 'Switches'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs">
                            {a.autoSubmitted ? (
                              <Badge variant="outline" className="text-amber-600 bg-amber-50 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Auto-Submitted
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-green-600 bg-green-50 flex items-center gap-1">
                                <UserCheck className="w-3 h-3" /> Manual
                              </Badge>
                            )}
                            <div className="text-[10px] mt-1 text-muted-foreground">{new Date(a.submitTime).toLocaleTimeString()}</div>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}