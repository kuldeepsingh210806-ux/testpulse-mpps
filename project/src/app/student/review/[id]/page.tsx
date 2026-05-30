"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMppsStore } from '@/hooks/use-mpps-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, ArrowLeft, BrainCircuit, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { personalizedStudyRecommendations, type PersonalizedStudyRecommendationsOutput } from '@/ai/flows/personalized-study-recommendations';

export default function ReviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { tests, attempts, currentUser, isLoaded } = useMppsStore();
  const [recommendations, setRecommendations] = useState<PersonalizedStudyRecommendationsOutput | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const test = tests.find(t => t.id === id);
  const attempt = attempts.find(a => a.testId === id && a.studentSr === currentUser?.srNumber);

  useEffect(() => {
    async function getRecommendations() {
      if (test && attempt && currentUser && !recommendations && !loadingAi) {
        setLoadingAi(true);
        try {
          const studentAnswers = test.questions.map(q => ({
            questionText: q.text,
            studentAnswer: q.options[attempt.answers[q.id]] || 'Not Answered',
            correctAnswer: q.options[q.correctIndex],
            isCorrect: attempt.answers[q.id] === q.correctIndex
          }));

          const res = await personalizedStudyRecommendations({
            subject: test.subject,
            className: currentUser.className,
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            studentAnswers
          });
          setRecommendations(res);
        } catch (error) {
          console.error("AI failed:", error);
        } finally {
          setLoadingAi(false);
        }
      }
    }
    if (isLoaded && test && attempt && currentUser) {
      getRecommendations();
    }
  }, [isLoaded, test, attempt, currentUser, recommendations, loadingAi]);

  if (!isLoaded || !test || !attempt) return null;

  const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link href="/student/dashboard">
            <Button variant="ghost" className="text-muted-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="text-right">
            <h1 className="text-3xl font-headline font-bold text-primary">{test.title} - Result Review</h1>
            <p className="text-muted-foreground">{test.subject} | {attempt.className}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <Card className="lg:col-span-1 border-t-4 border-t-accent shadow-lg text-center">
            <CardHeader>
              <CardTitle className="text-lg">Your Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-6xl font-headline font-bold text-primary mb-2">{percentage}%</div>
              <p className="text-muted-foreground mb-4">{attempt.score} out of {attempt.totalQuestions} marks</p>
              <Badge variant={percentage >= 40 ? "default" : "destructive"} className="text-md px-4 py-1">
                {percentage >= 40 ? "QUALIFIED" : "UNSATISFACTORY"}
              </Badge>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 border-t-4 border-t-primary shadow-lg overflow-hidden">
            <CardHeader className="bg-primary/5">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-6 h-6 text-primary" />
                <CardTitle className="text-xl">AI-Powered Performance Insights</CardTitle>
              </div>
              <CardDescription>Personalized analysis of your test results</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {loadingAi ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground animate-pulse">Analyzing your response patterns...</p>
                </div>
              ) : recommendations ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-3">Overall Analysis</h4>
                    <p className="text-primary/90 leading-relaxed italic border-l-4 border-primary/20 pl-4">
                      "{recommendations.overallAnalysis}"
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                      <h4 className="font-bold text-sm text-green-700 mb-2">Strengths</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-green-800">
                        {recommendations.strengths.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                      <h4 className="font-bold text-sm text-amber-700 mb-2">Areas for Improvement</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-amber-800">
                        {recommendations.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-2">Next Steps</h4>
                    <ul className="space-y-2">
                      {recommendations.studyRecommendations.map((r, i) => (
                        <li key={i} className="flex gap-2 text-sm text-primary">
                          <span className="text-accent font-bold">●</span> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Unable to generate AI recommendations at this time.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <h3 className="text-2xl font-headline font-bold text-primary mb-6">Question Detailed Review</h3>
        <div className="space-y-6 mb-12">
          {test.questions.map((q, idx) => {
            const studentIdx = attempt.answers[q.id];
            const isCorrect = studentIdx === q.correctIndex;

            return (
              <Card key={q.id} className={`border-l-8 ${isCorrect ? 'border-l-green-500' : studentIdx === undefined ? 'border-l-amber-500' : 'border-l-destructive'}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-bold text-muted-foreground">Q{idx + 1}</span>
                    {studentIdx === undefined ? (
                      <Badge variant="outline" className="text-amber-600 bg-amber-50">Not Answered</Badge>
                    ) : isCorrect ? (
                      <Badge variant="outline" className="text-green-600 bg-green-50 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Correct
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-destructive bg-destructive/5 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Incorrect
                      </Badge>
                    )}
                  </div>
                  <h4 className="text-lg font-medium mb-4">{q.text}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, oIdx) => {
                      let statusClasses = "border-muted bg-muted/10 text-muted-foreground";
                      if (oIdx === q.correctIndex) statusClasses = "border-green-500 bg-green-50 text-green-700 font-bold";
                      if (oIdx === studentIdx && !isCorrect) statusClasses = "border-destructive bg-destructive/5 text-destructive font-bold";

                      return (
                        <div key={oIdx} className={`p-3 rounded-lg border-2 text-sm flex justify-between items-center ${statusClasses}`}>
                          <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                          {oIdx === q.correctIndex && <CheckCircle2 className="w-4 h-4" />}
                          {oIdx === studentIdx && !isCorrect && <XCircle className="w-4 h-4" />}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
