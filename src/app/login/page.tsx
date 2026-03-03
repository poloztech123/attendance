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
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!identifier || !password) {
      setError('Please fill in all fields.');
      return;
    }
    
    const success = await login(selectedRole, identifier, password);
    
    if (!success) {
      if (password !== '123') {
        setError('Invalid password.');
      } else {
        const roleIdentifier = selectedRole === 'student' ? 'student number' : 'email';
        setError(`Invalid ${roleIdentifier} for the selected role.`);
      }
    }
  };
  
  const getIdentifierLabel = () => {
    switch(selectedRole) {
      case 'student': return 'Student Number';
      default: return 'Email';
    }
  }

  const getIdentifierPlaceholder = () => {
    switch(selectedRole) {
      case 'student': return 'e.g., STU001';
      case 'teacher': return 'e.g., a.turing@edu.com';
      case 'admin': return 'e.g., e.reed@edu.com';
      default: return 'e.g., name@edu.com';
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
            <Select onValueChange={(value: UserRole) => {
                setSelectedRole(value)
                setIdentifier('');
                setError('');
            }} defaultValue={selectedRole}>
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
          
          <div className="space-y-2">
            <Label htmlFor="identifier">{getIdentifierLabel()}</Label>
            <Input
                id="identifier"
                placeholder={getIdentifierPlaceholder()}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                type={selectedRole === 'student' ? 'text' : 'email'}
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
          
          {error && <p className="text-sm text-destructive text-center">{error}</p>}

        </CardContent>
        <CardFooter>
            <Button className="w-full" onClick={handleLogin} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : "Sign In"}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
