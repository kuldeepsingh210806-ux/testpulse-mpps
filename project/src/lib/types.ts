export type ClassSection = '10-A' | '10-B' | '10-H' | '12-Maths' | '12-Bio' | '12-Commerce';

export interface Question {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface Test {
  id: string;
  title: string;
  subject: string;
  assignedClass: ClassSection;
  durationMinutes: number;
  questions: Question[];
  createdAt: number;
  windowStart: string; // "07:00 AM"
  windowEnd: string;   // "08:00 PM"
}

export interface User {
  fullName: string;
  srNumber: string;
  className: ClassSection;
  role: 'student' | 'teacher';
  whatsappNumber?: string;
}

export interface RegisteredStudent extends User {
  passwordHash: string;
}

export interface Attempt {
  id: string;
  testId: string;
  studentSr: string;
  studentName: string;
  className: ClassSection;
  answers: Record<string, number>; // questionId -> selectedIndex
  score: number;
  totalQuestions: number;
  startTime: number;
  submitTime: number;
  tabSwitchCount: number;
  autoSubmitted: boolean;
}
