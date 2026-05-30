"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMppsStore } from '@/hooks/use-mpps-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClassSection } from '@/lib/types';
import { ArrowLeft, Lock, UserPlus, LogIn, User, Loader2, Phone } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { SchoolLogo } from '@/components/school-logo';

export default function StudentAccess() {
  const router = useRouter();
  const { registerAndLoginStudent, isLoaded, currentUser } = useMppsStore();
  const { toast } = useToast();
  
  const [loginData, setLoginData] = useState({
    srNumber: '',
    password: '',
  });

  const [registerData, setRegisterData] = useState({
    fullName: '',
    srNumber: '',
    className: '' as ClassSection | '',
    whatsappNumber: '',
    password: '',
  });

  useEffect(() => {
    if (isLoaded && currentUser && currentUser.role === 'student') {
      router.push('/student/dashboard');
    }
  }, [isLoaded, currentUser, router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginData.srNumber.trim() || !loginData.password) {
      toast({
        title: "Missing Credentials",
        description: "Please enter both SR Number and password.",
        variant: "destructive",
      });
      return;
    }

    const result = registerAndLoginStudent({
      srNumber: loginData.srNumber,
    }, loginData.password);

    if (result.success) {
      toast({ title: "Welcome Back", description: "Login successful." });
      router.push('/student/dashboard');
    } else {
      toast({
        title: "Login Failed",
        description: result.message || "Invalid SR Number or Password.",
        variant: "destructive",
      });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (
      !registerData.fullName.trim() || 
      !registerData.srNumber.trim() || 
      !registerData.className || 
      !registerData.whatsappNumber.trim() || 
      !registerData.password
    ) {
      toast({
        title: "Registration Incomplete",
        description: "All fields including Name, SR Number, Class, WhatsApp No., and Password are required.",
        variant: "destructive",
      });
      return;
    }

    const result = registerAndLoginStudent({
      fullName: registerData.fullName,
      srNumber: registerData.srNumber,
      className: registerData.className as ClassSection,
      whatsappNumber: registerData.whatsappNumber,
      role: 'student',
    }, registerData.password);

    if (result.success) {
      toast({
        title: "Success!",
        description: "Account created. Redirecting to your dashboard...",
      });
      router.push('/student/dashboard');
    } else {
      toast({
        title: "Account Error",
        description: result.message || "Could not create account at this time.",
        variant: "destructive",
      });
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-md shadow-2xl border-primary/20">
        <CardHeader className="space-y-1 pb-4">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <SchoolLogo className="w-12 h-12" />
          </div>
          <CardTitle className="text-3xl font-headline text-center text-primary">Student Access</CardTitle>
          <CardDescription className="text-center">
            MP Public School Examination Portal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1">
              <TabsTrigger value="login" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" /> Login
              </TabsTrigger>
              <TabsTrigger value="register" className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" /> Register
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-sr">SR Number</Label>
                  <Input 
                    id="login-sr" 
                    placeholder="Enter SR Number" 
                    required 
                    value={loginData.srNumber}
                    onChange={(e) => setLoginData(prev => ({ ...prev, srNumber: e.target.value.toUpperCase() }))}
                    className="bg-muted/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-pass">Password</Label>
                  <div className="relative">
                    <Input 
                      id="login-pass" 
                      type="password"
                      placeholder="Enter Password" 
                      required 
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      className="bg-muted/30 pl-10"
                    />
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 mt-4 h-12 text-lg font-bold">
                  Sign In
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-name">Student Full Name</Label>
                  <div className="relative">
                    <Input 
                      id="reg-name" 
                      placeholder="Enter Full Name" 
                      required 
                      value={registerData.fullName}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, fullName: e.target.value }))}
                      className="bg-muted/30 pl-10"
                    />
                    <User className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-sr">SR Number (ID)</Label>
                  <Input 
                    id="reg-sr" 
                    placeholder="e.g. 2024101" 
                    required 
                    value={registerData.srNumber}
                    onChange={(e) => setRegisterData(prev => ({ ...prev, srNumber: e.target.value.toUpperCase() }))}
                    className="bg-muted/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-class">Class Section</Label>
                  <Select 
                    value={registerData.className}
                    onValueChange={(val) => setRegisterData(prev => ({ ...prev, className: val as ClassSection }))}
                  >
                    <SelectTrigger className="bg-muted/30">
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10-A">10-A</SelectItem>
                      <SelectItem value="10-B">10-B</SelectItem>
                      <SelectItem value="10-H">10-H</SelectItem>
                      <SelectItem value="12-Maths">12-Maths</SelectItem>
                      <SelectItem value="12-Bio">12-Bio</SelectItem>
                      <SelectItem value="12-Commerce">12-Commerce</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-whatsapp">WhatsApp Number</Label>
                  <div className="relative">
                    <Input 
                      id="reg-whatsapp" 
                      placeholder="Enter WhatsApp No." 
                      required
                      value={registerData.whatsappNumber}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                      className="bg-muted/30 pl-10"
                    />
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-pass">Create Password</Label>
                  <div className="relative">
                    <Input 
                      id="reg-pass" 
                      type="password"
                      placeholder="Set Password" 
                      required 
                      value={registerData.password}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                      className="bg-muted/30 pl-10"
                    />
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 mt-4 h-12 text-lg font-bold">
                  Create Account & Enter
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}