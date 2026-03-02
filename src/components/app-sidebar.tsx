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
  Shield,
  GraduationCap,
  Lightbulb,
} from 'lucide-react';
import Link from 'next/link';

export function AppSidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const searchParams = usePathname();

  const getIsActive = (href: string) => {
    const [basePath, params] = href.split('?');
    if (pathname !== basePath) return false;
    if (!params) return true;
    const urlParams = new URLSearchParams(params);
    const tab = urlParams.get('tab');
    const currentTab = new URLSearchParams(searchParams).get('tab');
    return tab === (currentTab || 'students');
  };

  const adminNav = [
    { href: '/admin?tab=students', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin?tab=insights', label: 'AI Insights', icon: Lightbulb },
  ];

  const teacherNav = [
    { href: '/teacher?tab=dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher?tab=insights', label: 'AI Insights', icon: Lightbulb },
  ];

  const studentNav = [
    { href: '/student', label: 'Dashboard', icon: LayoutDashboard },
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
              <SidebarMenuButton asChild isActive={getIsActive(item.href)} tooltip={item.label}>
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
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
