'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import type { UserProfile, UserRole } from '@/lib/types';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const { login, usersByRole } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [usersForRole, setUsersForRole] = useState<UserProfile[]>(usersByRole('student'));
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [error, setError] = useState('');

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setUsersForRole(usersByRole(role));
    setSelectedUser('');
  };

  const handleLogin = () => {
    if (!selectedUser) {
      setError('Please select a user to log in.');
      return;
    }
    setError('');
    login(selectedUser);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
             <Logo />
          </div>
          <CardTitle className="font-headline text-3xl">Welcome to EduAttend</CardTitle>
          <CardDescription>Select a role and user to sign in</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="role">Select Role</Label>
            <Select onValueChange={(value: UserRole) => handleRoleChange(value)} defaultValue={selectedRole}>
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
            <Label htmlFor="user">Select User</Label>
            <Select onValueChange={setSelectedUser} value={selectedUser} disabled={!selectedRole}>
              <SelectTrigger id="user" className="w-full">
                <SelectValue placeholder="Select a user" />
              </SelectTrigger>
              <SelectContent>
                {usersForRole.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
        <CardFooter>
          <Button className="w-full bg-primary hover:bg-primary/90" onClick={handleLogin}>
            Sign In
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
