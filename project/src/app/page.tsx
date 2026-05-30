"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, ShieldCheck } from 'lucide-react';
import { SchoolLogo } from '@/components/school-logo';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-8 bg-background">
      <div className="max-w-4xl w-full text-center mb-12 flex flex-col items-center">
        <SchoolLogo className="w-24 h-24 mb-6 shadow-xl" />
        <h1 className="text-4xl sm:text-6xl font-headline mb-4 text-primary">MP Public School</h1>
        <p className="text-lg text-muted-foreground font-body max-w-2xl mx-auto">
          Mathuranagar, Maharajganj. Secure and intelligent school examination portal for Class 10 and 12 students.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="hover:shadow-xl transition-shadow border-2 hover:border-accent group">
          <CardHeader className="text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-2 text-primary group-hover:text-accent transition-colors" />
            <CardTitle className="text-2xl font-headline">Student Portal</CardTitle>
            <CardDescription>Register and attempt assigned MCQ tests</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Link href="/student/register" className="w-full">
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                Register / Login
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-xl transition-shadow border-2 hover:border-primary group">
          <CardHeader className="text-center">
            <ShieldCheck className="w-12 h-12 mx-auto mb-2 text-primary group-hover:text-primary transition-colors" />
            <CardTitle className="text-2xl font-headline">Teacher Console</CardTitle>
            <CardDescription>Protected access for faculty management</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Link href="/teacher/login" className="w-full">
              <Button size="lg" variant="outline" className="w-full border-primary text-primary hover:bg-primary/10">
                Faculty Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-16 text-muted-foreground text-sm text-center">
        <p>&copy; {new Date().getFullYear()} MP Public School, Mathuranagar, Maharajganj.</p>
        <p>All rights reserved.</p>
      </footer>
    </div>
  );
}
