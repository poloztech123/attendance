'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { useAuth } from '@/hooks/use-auth';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Book,
  ClipboardList,
  GraduationCap,
  Shield,
  Lightbulb,
  CalendarCheck,
} from 'lucide-react';
import Link from 'next/link';

export function AppSidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  const adminNav = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/management', label: 'Management', icon: Users },
    { href: '/admin/insights', label: 'AI Insights', icon: Lightbulb },
  ];

  const teacherNav = [
    { href: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/courses', label: 'My Courses', icon: Book },
    { href: '/teacher/insights', label: 'AI Insights', icon: Lightbulb },
  ];

  const studentNav = [
    { href: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/student/attendance', label: 'My Attendance', icon: CalendarCheck },
  ];

  let navItems = studentNav;
  if (user?.role === 'admin') navItems = adminNav;
  if (user?.role === 'teacher') navItems = teacherNav;

  return (
    <Sidebar>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} passHref>
                <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.label}>
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 p-2 rounded-md bg-muted text-sm">
           {user?.role === 'admin' && <Shield className="text-muted-foreground" />}
           {user?.role === 'teacher' && <GraduationCap className="text-muted-foreground" />}
           {user?.role === 'student' && <Users className="text-muted-foreground" />}
           <span className="font-medium capitalize">{user?.role} View</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
