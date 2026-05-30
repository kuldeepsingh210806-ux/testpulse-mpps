"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMppsStore } from '@/hooks/use-mpps-store';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function ExamPage() {
  const { id } = useParams();
  const router = useRouter();
  const { tests, attempts, currentUser, saveAttempt, isLoaded } = useMppsStore();

  const test = tests.find(t => t.id === id);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [time, period] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  // Submission logic
  const handleSubmit = useCallback((auto = false) => {
    if (isSubmitted || !test || !currentUser) return;

    let score = 0;
    test.questions.forEach(q => {
      if (answers[q.id] === q.correctIndex) score++;
    });

    saveAttempt({
      id: Math.random().toString(36).substring(7),
      testId: test.id,
      studentSr: currentUser.srNumber,
      studentName: currentUser.fullName,
      className: currentUser.className,
      answers,
      score,
      totalQuestions: test.questions.length,
      startTime: Date.now() - (test.durationMinutes * 60 - timeLeft) * 1000,
      submitTime: Date.now(),
      tabSwitchCount,
      autoSubmitted: auto
    });

    setIsSubmitted(true);
    router.push(`/student/review/${test.id}`);
  }, [isSubmitted, test, currentUser, answers, timeLeft, tabSwitchCount, saveAttempt, router]);

  // Initial setup and security check
  useEffect(() => {
    if (!isLoaded || !test || !currentUser) return;
    
    // Check if within time window
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const startMins = timeToMinutes(test.windowStart);
    const endMins = timeToMinutes(test.windowEnd);

    if (currentMins < startMins || currentMins > endMins) {
      alert("Unauthorized Access: You are attempting to enter a test outside of its permitted daily window.");
      router.push('/student/dashboard');
      return;
    }

    const existing = attempts.find(a => a.testId === id && a.studentSr === currentUser.srNumber);
    if (existing) {
      router.push('/student/dashboard');
      return;
    }

    if (!hasStarted) {
      setTimeLeft(test.durationMinutes * 60);
      setHasStarted(true);
    }

    const handleBlur = () => setTabSwitchCount(prev => prev + 1);
    window.addEventListener('blur', handleBlur);

    return () => window.removeEventListener('blur', handleBlur);
  }, [isLoaded, test, currentUser, attempts, id, router, hasStarted]);

  // Strict Timer Effect
  useEffect(() => {
    if (!hasStarted || isSubmitted) return;

    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, hasStarted, handleSubmit]);

  if (!isLoaded || !test || !currentUser) return null;

  const currentQuestion = test.questions[currentIdx];
  const progress = ((currentIdx + 1) / test.questions.length) * 100;
  
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isTimeCritical = timeLeft < 300; // Less than 5 minutes

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 sticky top-0 bg-background/90 backdrop-blur-md p-4 z-10 rounded-xl shadow-lg border border-primary/10">
          <div className="flex flex-col">
            <h1 className="text-2xl font-headline font-bold text-primary">{test.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs uppercase tracking-wider">{test.subject}</Badge>
              <Badge variant="outline" className="text-xs">{currentUser.className}</Badge>
            </div>
          </div>
          
          <div className={`flex flex-col items-center justify-center px-6 py-2 rounded-xl border-2 transition-all duration-500 shadow-inner ${isTimeCritical ? 'border-destructive bg-destructive/5 text-destructive animate-pulse' : 'border-primary/20 bg-primary/5 text-primary'}`}>
            <div className="flex items-center gap-2 font-mono font-bold text-3xl">
              <Clock className={`w-6 h-6 ${isTimeCritical ? 'animate-bounce' : ''}`} />
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Remaining Time</span>
          </div>
        </header>

        {tabSwitchCount > 0 && (
          <Alert variant="destructive" className="mb-6 border-2 border-destructive bg-destructive/5">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle className="font-bold">Security Violation Detected</AlertTitle>
            <AlertDescription>
              We detected {tabSwitchCount} unauthorized window switch(es). Please stay on this tab. All violations are recorded in your final submission report.
            </AlertDescription>
          </Alert>
        )}

        <Card className="shadow-2xl border-t-4 border-t-primary overflow-hidden bg-card/50 backdrop-blur-sm">
          <CardHeader className="bg-muted/30 border-b">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Question {currentIdx + 1} of {test.questions.length}</span>
              <span className="text-sm font-bold text-primary">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-3 bg-muted" />
          </CardHeader>
          <CardContent className="py-12 px-6 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-medium mb-10 leading-tight text-foreground/90">{currentQuestion.text}</h2>
            <RadioGroup 
              value={answers[currentQuestion.id]?.toString()} 
              onValueChange={(val) => setAnswers(prev => ({ ...prev, [currentQuestion.id]: parseInt(val) }))}
              className="space-y-4"
            >
              {currentQuestion.options.map((option, idx) => (
                <div 
                  key={idx} 
                  className={`flex items-center space-x-4 p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer group ${answers[currentQuestion.id] === idx ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-md' : 'border-muted-foreground/10 hover:border-primary/40 hover:bg-muted/50'}`}
                  onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: idx }))}
                >
                  <RadioGroupItem value={idx.toString()} id={`opt-${idx}`} className="sr-only" />
                  <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 font-bold text-lg transition-colors ${answers[currentQuestion.id] === idx ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30 text-muted-foreground group-hover:border-primary/50 group-hover:text-primary'}`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <Label htmlFor={`opt-${idx}`} className="flex-grow text-xl font-normal cursor-pointer text-foreground/80">{option}</Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
          <CardFooter className="flex justify-between p-8 bg-muted/20 border-t">
            <Button 
              variant="outline" 
              onClick={() => setCurrentIdx(prev => prev - 1)} 
              disabled={currentIdx === 0}
              className="border-primary/40 text-primary hover:bg-primary/10 h-12 px-8 rounded-xl font-bold"
            >
              Previous
            </Button>
            
            {currentIdx === test.questions.length - 1 ? (
              <Button 
                onClick={() => {
                  if (confirm("FINAL SUBMISSION: Are you sure? You cannot modify answers after this.")) {
                    handleSubmit();
                  }
                }} 
                className="bg-primary hover:bg-primary/90 px-10 h-12 rounded-xl font-bold text-lg shadow-lg shadow-primary/20"
              >
                Submit Examination
              </Button>
            ) : (
              <Button 
                onClick={() => setCurrentIdx(prev => prev + 1)}
                className="bg-primary hover:bg-primary/90 px-12 h-12 rounded-xl font-bold text-lg shadow-lg shadow-primary/20"
              >
                Next Question
              </Button>
            )}
          </CardFooter>
        </Card>

        <div className="flex flex-wrap gap-2 mt-10 justify-center">
          {test.questions.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => setCurrentIdx(idx)}
              className={`h-12 w-12 rounded-xl text-sm font-bold transition-all duration-300 transform ${
                currentIdx === idx 
                  ? 'bg-primary text-white scale-110 shadow-xl ring-4 ring-primary/20' 
                  : answers[q.id] !== undefined 
                    ? 'bg-accent/20 text-accent border-2 border-accent shadow-sm' 
                    : 'bg-muted/50 text-muted-foreground border-2 border-transparent'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <footer className="mt-12 text-center text-muted-foreground/60 text-xs italic">
          <p>Secure Exam Protocol Active • {test.windowStart} - {test.windowEnd} Daily Bound</p>
        </footer>
      </div>
    </div>
  );
}