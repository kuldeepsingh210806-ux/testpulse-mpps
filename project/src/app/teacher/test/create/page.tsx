"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMppsStore } from '@/hooks/use-mpps-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClassSection, Question } from '@/lib/types';
import { Plus, Trash2, ArrowLeft, Save, ClipboardList, CheckCircle2, Clock } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function CreateTest() {
  const router = useRouter();
  const { addTest } = useMppsStore();
  const { toast } = useToast();
  
  const [testInfo, setTestInfo] = useState({
    title: '',
    subject: '',
    assignedClass: '' as ClassSection | '',
    durationMinutes: 30,
    startHour: '07',
    startMin: '00',
    startPeriod: 'AM',
    endHour: '08',
    endMin: '00',
    endPeriod: 'PM'
  });

  const [questions, setQuestions] = useState<Question[]>([
    { id: '1', text: '', options: ['', '', '', ''], correctIndex: 0 }
  ]);

  const handleAddQuestion = () => {
    setQuestions([...questions, { 
      id: Math.random().toString(36).substring(7), 
      text: '', 
      options: ['', '', '', ''], 
      correctIndex: 0 
    }]);
  };

  const handleRemoveQuestion = (idx: number) => {
    if (questions.length === 1) return;
    const q = [...questions];
    q.splice(idx, 1);
    setQuestions(q);
  };

  const updateQuestion = (idx: number, data: Partial<Question>) => {
    const q = [...questions];
    q[idx] = { ...q[idx], ...data };
    setQuestions(q);
  };

  const updateOption = (qIdx: number, oIdx: number, val: string) => {
    const q = [...questions];
    const opts = [...q[qIdx].options] as [string, string, string, string];
    opts[oIdx] = val;
    q[qIdx].options = opts;
    setQuestions(q);
  };

  const handleSave = () => {
    if (!testInfo.title || !testInfo.assignedClass || !testInfo.subject) {
      toast({ title: "Validation Error", description: "Please fill all test metadata.", variant: "destructive" });
      return;
    }

    if (questions.some(q => !q.text || q.options.some(o => !o))) {
      toast({ title: "Incomplete Questions", description: "Please ensure all questions and options are filled.", variant: "destructive" });
      return;
    }

    const windowStart = `${testInfo.startHour}:${testInfo.startMin} ${testInfo.startPeriod}`;
    const windowEnd = `${testInfo.endHour}:${testInfo.endMin} ${testInfo.endPeriod}`;

    addTest({
      id: Math.random().toString(36).substring(7),
      title: testInfo.title,
      subject: testInfo.subject,
      assignedClass: testInfo.assignedClass as ClassSection,
      durationMinutes: testInfo.durationMinutes,
      questions,
      createdAt: Date.now(),
      windowStart,
      windowEnd
    });

    toast({ title: "Success", description: "Examination created and assigned successfully." });
    router.push('/teacher/dashboard');
  };

  const timeOptions = (limit: number) => Array.from({ length: limit }, (_, i) => String(i).padStart(2, '0'));
  const hourOptions = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-white p-4 shadow-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/teacher/dashboard" className="hover:bg-white/10 p-2 rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-headline font-bold">Exam Factory</h1>
          </div>
          <Button onClick={handleSave} className="bg-accent hover:bg-accent/90 text-white font-bold px-6 shadow-lg">
            <Save className="w-4 h-4 mr-2" />
            Publish Test
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-8">
        <Card className="mb-8 border-primary/20 shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5">
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" />
              Test Configuration
            </CardTitle>
            <CardDescription>Define the basic details and access window of the examination</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Test Title</Label>
                <Input 
                  id="title" 
                  placeholder="Ex: Mid-Term Physics Mock" 
                  value={testInfo.title}
                  onChange={(e) => setTestInfo({...testInfo, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input 
                  id="subject" 
                  placeholder="Ex: Physics" 
                  value={testInfo.subject}
                  onChange={(e) => setTestInfo({...testInfo, subject: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class">Assign to Class</Label>
                <Select onValueChange={(val) => setTestInfo({...testInfo, assignedClass: val as ClassSection})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Class 10</SelectLabel>
                      <SelectItem value="10-A">10-A</SelectItem>
                      <SelectItem value="10-B">10-B</SelectItem>
                      <SelectItem value="10-H">10-H</SelectItem>
                    </SelectGroup>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>Class 12</SelectLabel>
                      <SelectItem value="12-Maths">12-Maths</SelectItem>
                      <SelectItem value="12-Bio">12-Bio</SelectItem>
                      <SelectItem value="12-Commerce">12-Commerce</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Exam Duration (Minutes)</Label>
                <Input 
                  id="duration" 
                  type="number"
                  value={testInfo.durationMinutes}
                  onChange={(e) => setTestInfo({...testInfo, durationMinutes: parseInt(e.target.value)})}
                />
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4" />
                Submission Window (Daily Time Bounds)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label>Window Starts (AM/PM)</Label>
                  <div className="flex gap-2">
                    <Select value={testInfo.startHour} onValueChange={(v) => setTestInfo({...testInfo, startHour: v})}>
                      <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                      <SelectContent>{hourOptions.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={testInfo.startMin} onValueChange={(v) => setTestInfo({...testInfo, startMin: v})}>
                      <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                      <SelectContent>{timeOptions(60).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={testInfo.startPeriod} onValueChange={(v) => setTestInfo({...testInfo, startPeriod: v})}>
                      <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="AM">AM</SelectItem><SelectItem value="PM">PM</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Window Ends (AM/PM)</Label>
                  <div className="flex gap-2">
                    <Select value={testInfo.endHour} onValueChange={(v) => setTestInfo({...testInfo, endHour: v})}>
                      <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                      <SelectContent>{hourOptions.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={testInfo.endMin} onValueChange={(v) => setTestInfo({...testInfo, endMin: v})}>
                      <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                      <SelectContent>{timeOptions(60).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={testInfo.endPeriod} onValueChange={(v) => setTestInfo({...testInfo, endPeriod: v})}>
                      <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="AM">AM</SelectItem><SelectItem value="PM">PM</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 italic">
                Students will only be able to begin and submit their answers within this daily window.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-headline font-bold text-primary">Questions List</h2>
            <Button variant="outline" size="sm" onClick={handleAddQuestion} className="border-primary text-primary">
              <Plus className="w-4 h-4 mr-1" /> Add Question
            </Button>
          </div>

          {questions.map((q, qIdx) => (
            <Card key={q.id} className="border-t-4 border-t-accent shadow-md">
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-md text-muted-foreground uppercase tracking-wider">Question {qIdx + 1}</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => handleRemoveQuestion(qIdx)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-5 h-5" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Input 
                    value={q.text} 
                    onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
                    placeholder="Enter the question here..."
                    className="text-lg py-6"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Option {String.fromCharCode(65 + oIdx)}</Label>
                      <div className="flex items-center gap-2">
                        <Input 
                          value={opt} 
                          onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                          placeholder={`Option ${oIdx + 1}`}
                          className={q.correctIndex === oIdx ? "border-green-500 bg-green-50" : ""}
                        />
                        <Button 
                          variant={q.correctIndex === oIdx ? "default" : "outline"}
                          size="icon"
                          className={q.correctIndex === oIdx ? "bg-green-500 hover:bg-green-600" : ""}
                          onClick={() => updateQuestion(qIdx, { correctIndex: oIdx })}
                        >
                          {q.correctIndex === oIdx ? <CheckCircle2 className="w-4 h-4" /> : oIdx + 1}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          <Button onClick={handleAddQuestion} variant="outline" className="w-full py-8 border-dashed border-2 text-muted-foreground hover:text-primary hover:border-primary">
            <Plus className="w-6 h-6 mr-2" />
            Add New Question
          </Button>
        </div>
      </main>
    </div>
  );
}
