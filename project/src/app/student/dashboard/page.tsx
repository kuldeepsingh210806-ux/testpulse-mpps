"use client";

import { useMppsStore } from '@/hooks/use-mpps-store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogOut, Clock, BookOpen, ChevronRight, Eye, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { SchoolLogo } from '@/components/school-logo';
import { useState, useEffect } from 'react';

export default function StudentDashboard() {
  const router = useRouter();
  const { tests, attempts, currentUser, logout, isLoaded } = useMppsStore();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    if (isLoaded && (!currentUser || currentUser.role !== 'student')) {
      router.push('/student/register');
    }
  }, [isLoaded, currentUser, router]);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!isLoaded || !currentUser || currentUser.role !== 'student') return null;

  const classTests = tests.filter(t => t.assignedClass === currentUser.className);
  
  const getAttempt = (testId: string) => {
    return attempts.find(a => a.testId === testId && a.studentSr === currentUser.srNumber);
  };

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [time, period] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SchoolLogo className="w-12 h-12 border-white/20" />
            <div>
              <h1 className="text-xl font-headline font-bold">Examination Portal</h1>
              <p className="text-sm opacity-80">{currentUser.fullName} ({currentUser.className})</p>
            </div>
          </div>
          <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10" onClick={() => { logout(); router.push('/'); }}>
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-headline font-bold text-primary mb-2">Available Examinations</h2>
            <p className="text-muted-foreground">Assigned tests for {currentUser.className}</p>
          </div>
          <div className="bg-muted/50 p-4 rounded-xl border flex items-center gap-3">
            <CalendarClock className="w-5 h-5 text-primary" />
            <div className="text-sm min-w-[140px]">
              <p className="font-bold text-primary">Current Server Time</p>
              <p className="font-mono text-muted-foreground">
                {now ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Loading..."}
              </p>
            </div>
          </div>
        </div>

        {classTests.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border-2 border-dashed border-muted">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted" />
            <h3 className="text-xl font-headline font-semibold text-muted-foreground">No tests assigned yet.</h3>
            <p className="text-muted-foreground">Check back later for scheduled exams.</p>
          </div>
        ) : (
          <div className="test-grid">
            {classTests.map(test => {
              const attempt = getAttempt(test.id);
              const isAttempted = !!attempt;

              let isWithinWindow = false;
              let isUpcoming = false;

              if (now) {
                const currentMins = now.getHours() * 60 + now.getMinutes();
                const startMins = timeToMinutes(test.windowStart);
                const endMins = timeToMinutes(test.windowEnd);
                isWithinWindow = currentMins >= startMins && currentMins <= endMins;
                isUpcoming = currentMins < startMins;
              }

              return (
                <Card key={test.id} className={`overflow-hidden transition-all flex flex-col ${isAttempted ? 'opacity-80' : 'hover:shadow-xl'}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={isAttempted ? "secondary" : isWithinWindow ? "default" : "destructive"}>
                        {isAttempted ? "Completed" : !now ? "..." : isWithinWindow ? "Available" : isUpcoming ? "Upcoming" : "Closed"}
                      </Badge>
                      <div className="flex items-center text-muted-foreground text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {test.durationMinutes} mins
                      </div>
                    </div>
                    <CardTitle className="text-xl font-headline">{test.title}</CardTitle>
                    <CardDescription className="font-bold text-accent">{test.subject}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="mt-2 space-y-1.5 p-3 bg-muted/30 rounded-lg border border-muted text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Window Opens:</span>
                        <span className="font-bold">{test.windowStart}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Window Closes:</span>
                        <span className="font-bold text-destructive">{test.windowEnd}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t flex flex-col gap-3">
                      {isAttempted ? (
                        <>
                          <div className="flex justify-between items-center text-sm mb-2 px-1">
                            <span className="text-muted-foreground">Your Score:</span>
                            <span className="font-bold text-primary">
                              {attempt.score}/{attempt.totalQuestions} ({Math.round((attempt.score / attempt.totalQuestions) * 100)}%)
                            </span>
                          </div>
                          <Link href={`/student/review/${test.id}`} className="w-full">
                            <Button variant="outline" className="w-full group border-primary/20 text-primary">
                              <Eye className="w-4 h-4 mr-2" />
                              View Results
                            </Button>
                          </Link>
                        </>
                      ) : now && isWithinWindow ? (
                        <Link href={`/student/test/${test.id}`} className="w-full">
                          <Button className="w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/10">
                            Start Examination
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      ) : (
                        <Button disabled variant="outline" className="w-full border-dashed">
                          {!now ? "Syncing..." : isUpcoming ? "Window Opens at " + test.windowStart : "Submission Window Closed"}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}