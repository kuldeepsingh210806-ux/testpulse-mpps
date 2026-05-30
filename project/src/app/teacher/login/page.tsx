"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMppsStore } from '@/hooks/use-mpps-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Key } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { SchoolLogo } from '@/components/school-logo';

export default function TeacherLogin() {
  const router = useRouter();
  const { loginUser } = useMppsStore();
  const { toast } = useToast();
  const [passkey, setPasskey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey === 'MPPS01') {
      loginUser({
        fullName: 'Faculty Administrator',
        srNumber: 'ADMIN',
        className: '10-A', // Dummy
        role: 'teacher',
      });
      router.push('/teacher/dashboard');
    } else {
      toast({
        title: "Access Denied",
        description: "Invalid passkey. Please check with the school office.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl border-primary">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <SchoolLogo className="w-12 h-12" />
          </div>
          <CardTitle className="text-3xl font-headline text-center">Faculty Login</CardTitle>
          <CardDescription className="text-center font-body">
            Restricted access for MP Public School Teachers only
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="passkey">Secure Passkey</Label>
              <div className="relative">
                <Input 
                  id="passkey" 
                  type="password"
                  placeholder="Enter administrator passkey" 
                  required 
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  className="pl-10 h-12"
                />
                <Key className="w-5 h-5 absolute left-3 top-3.5 text-muted-foreground" />
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-lg h-12">
              Unlock Console
            </Button>
            <p className="text-center text-xs text-muted-foreground italic">
              Student attempts to access teacher features are monitored and logged.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
