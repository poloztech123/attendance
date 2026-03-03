'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import type { UserRole } from '@/lib/types';
import { Logo } from '@/components/logo';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);


export default function LoginPage() {
  const { loginAsStudent, loginWithGoogle, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const handleStudentLogin = async () => {
    setError('');
    if (!studentNumber || !password) {
      setError('Please enter student number and password.');
      return;
    }
    const user = await loginAsStudent(studentNumber, password);
    if (!user) {
      setError('Invalid student number or password.');
    }
  };

  const handleGoogleLogin = async () => {
      setError('');
      try {
        await loginWithGoogle();
      } catch (e) {
        toast({
            title: "Login Failed",
            description: "Could not log in with Google. Please try again.",
            variant: "destructive"
        })
      }
  }


  const renderForm = () => {
    switch (selectedRole) {
      case 'student':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="student-number">Student Number</Label>
              <Input
                id="student-number"
                placeholder="e.g., STU001"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Password is "123"'
              />
            </div>
          </>
        );
      case 'teacher':
      case 'admin':
        return (
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Please sign in using your official Google account to access the {selectedRole} dashboard.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  const renderButton = () => {
    switch(selectedRole) {
        case 'student':
            return (
                <Button className="w-full" onClick={handleStudentLogin} disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : "Sign In"}
                </Button>
            )
        case 'teacher':
        case 'admin':
            return (
                 <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : <><GoogleIcon /> Sign in with Google</>}
                 </Button>
            )
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
             <Logo />
          </div>
          <CardTitle className="font-headline text-3xl">Welcome to EduAttend</CardTitle>
          <CardDescription>Select your role to sign in</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="role">I am a...</Label>
            <Select onValueChange={(value: UserRole) => setSelectedRole(value)} defaultValue={selectedRole}>
              <SelectTrigger id="role" className="w-full">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="teacher">Teacher</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {renderForm()}
          
          {error && <p className="text-sm text-destructive text-center">{error}</p>}

        </CardContent>
        <CardFooter>
            {renderButton()}
        </CardFooter>
      </Card>
    </div>
  );
}
