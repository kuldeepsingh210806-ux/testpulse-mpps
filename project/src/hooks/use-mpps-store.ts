"use client";

import { useState, useEffect, useCallback } from 'react';
import { Test, Attempt, User, RegisteredStudent, ClassSection } from '@/lib/types';

const INITIAL_TESTS: Test[] = [
  {
    id: 't1',
    title: 'Final Physics Mock',
    subject: 'Physics',
    assignedClass: '12-Maths',
    durationMinutes: 30,
    createdAt: Date.now(),
    windowStart: '07:00 AM',
    windowEnd: '08:00 PM',
    questions: [
      {
        id: 'q1',
        text: 'What is the SI unit of electric current?',
        options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
        correctIndex: 2
      },
      {
        id: 'q2',
        text: 'The bending of light as it passes from one medium to another is called:',
        options: ['Reflection', 'Refraction', 'Diffraction', 'Dispersion'],
        correctIndex: 1
      }
    ]
  }
];

export function useMppsStore() {
  const [tests, setTests] = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [registeredStudents, setRegisteredStudents] = useState<RegisteredStudent[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadStore = () => {
      const storedTests = localStorage.getItem('mpps_tests');
      const storedAttempts = localStorage.getItem('mpps_attempts');
      const storedUser = localStorage.getItem('mpps_current_user');
      const storedRegistry = localStorage.getItem('mpps_student_registry');

      if (storedTests) setTests(JSON.parse(storedTests));
      else {
        setTests(INITIAL_TESTS);
        localStorage.setItem('mpps_tests', JSON.stringify(INITIAL_TESTS));
      }
      
      if (storedAttempts) setAttempts(JSON.parse(storedAttempts));
      if (storedUser) setCurrentUser(JSON.parse(storedUser));
      if (storedRegistry) setRegisteredStudents(JSON.parse(storedRegistry));
      
      setIsLoaded(true);
    };

    loadStore();
  }, []);

  const saveTests = (newTests: Test[]) => {
    setTests(newTests);
    localStorage.setItem('mpps_tests', JSON.stringify(newTests));
  };

  const addTest = (test: Test) => saveTests([test, ...tests]);
  
  const deleteTest = (id: string) => {
    const updatedTests = tests.filter(t => t.id !== id);
    saveTests(updatedTests);
    const updatedAttempts = attempts.filter(a => a.testId !== id);
    setAttempts(updatedAttempts);
    localStorage.setItem('mpps_attempts', JSON.stringify(updatedAttempts));
  };

  const saveAttempt = (attempt: Attempt) => {
    setAttempts(prev => {
      const updated = [...prev, attempt];
      localStorage.setItem('mpps_attempts', JSON.stringify(updated));
      return updated;
    });
  };

  const loginUser = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('mpps_current_user', JSON.stringify(user));
  };

  const deleteStudent = (srNumber: string) => {
    const updatedRegistry = registeredStudents.filter(s => s.srNumber !== srNumber);
    setRegisteredStudents(updatedRegistry);
    localStorage.setItem('mpps_student_registry', JSON.stringify(updatedRegistry));
    
    // Also remove their attempts
    const updatedAttempts = attempts.filter(a => a.studentSr !== srNumber);
    setAttempts(updatedAttempts);
    localStorage.setItem('mpps_attempts', JSON.stringify(updatedAttempts));
  };

  const registerAndLoginStudent = useCallback((userData: Partial<User>, passwordPlain: string): { success: boolean; message?: string } => {
    const normalizedSr = userData.srNumber?.trim().toUpperCase();
    if (!normalizedSr) return { success: false, message: "SR Number is required." };

    const storedRegistry = localStorage.getItem('mpps_student_registry');
    const registry: RegisteredStudent[] = storedRegistry ? JSON.parse(storedRegistry) : [];
    
    const existing = registry.find(s => s.srNumber.toUpperCase() === normalizedSr);
    
    if (existing) {
      if (existing.passwordHash === passwordPlain) {
        const fullUser: User = {
          fullName: existing.fullName,
          srNumber: existing.srNumber,
          className: existing.className,
          role: 'student',
          whatsappNumber: existing.whatsappNumber
        };
        loginUser(fullUser);
        return { success: true };
      } else {
        return { 
          success: false, 
          message: "Incorrect password. Please verify your credentials." 
        };
      }
    } 

    if (!userData.fullName || !userData.className) {
      return { 
        success: false, 
        message: "This SR Number is not registered. Please switch to the Register tab to create an account." 
      };
    }

    const newStudent: RegisteredStudent = {
      fullName: userData.fullName.trim(),
      srNumber: normalizedSr,
      className: userData.className as ClassSection,
      role: 'student',
      passwordHash: passwordPlain,
      whatsappNumber: userData.whatsappNumber
    };
    
    const updatedRegistry = [...registry, newStudent];
    setRegisteredStudents(updatedRegistry);
    localStorage.setItem('mpps_student_registry', JSON.stringify(updatedRegistry));
    
    const studentUser: User = {
      fullName: newStudent.fullName,
      srNumber: newStudent.srNumber,
      className: newStudent.className,
      role: 'student',
      whatsappNumber: newStudent.whatsappNumber
    };
    loginUser(studentUser);
    
    return { success: true };
  }, []);

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mpps_current_user');
  };

  return {
    tests,
    attempts,
    currentUser,
    registeredStudents,
    isLoaded,
    addTest,
    deleteTest,
    deleteStudent,
    saveAttempt,
    loginUser,
    registerAndLoginStudent,
    logout
  };
}
