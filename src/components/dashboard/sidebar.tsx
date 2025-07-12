
'use client';

import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { LogOut, LayoutDashboard, MessageSquare, BookOpen, Users, BarChart, Settings, GraduationCap, School, Shield, Building, FileText, School2, PenSquare } from 'lucide-react';

const studentLinks = [
  { href: '/student', label: 'Painel', icon: LayoutDashboard },
  { href: '/student/courses', label: 'Cursos', icon: BookOpen },
  { href: '/student/chat', label: 'Chat', icon: MessageSquare },
];

const teacherLinks = [
  { href: '/teacher', label: 'Painel', icon: LayoutDashboard },
  { href: '/teacher/students', label: 'Alunos', icon: Users },
  { href: '/teacher/grades', label: 'Lançar Notas', icon: PenSquare },
  { href: '/teacher/chat', label: 'Chat', icon: MessageSquare },
];

const adminLinks = [
  { href: '/admin', label: 'Painel', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Usuários', icon: Users },
  { href: '/admin/districts', label: 'Distritos', icon: Building },
  { href: '/admin/classes', label: 'Turmas', icon: School2 },
  { href: '/admin/courses', label: 'Cursos', icon: BookOpen },
  { href: '/admin/exams', label: 'Avaliações', icon: FileText },
  { href: '/teacher/grades', label: 'Lançar Notas', icon: PenSquare },
  { href: '/admin/analytics', label: 'Análises', icon: BarChart },
];

const roleIcons: { [key: string]: React.ElementType } = {
    student: GraduationCap,
    teacher: School,
    admin: Shield,
};

const roleNames: { [key: string]: string } = {
    student: 'Aluno',
    teacher: 'Professor',
    admin: 'Super-Admin',
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const role = pathname.split('/')[1] || 'student';
  const links = role === 'teacher' ? teacherLinks : role === 'admin' ? adminLinks : studentLinks;
  const RoleIcon = roleIcons[role];

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-3 p-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <GraduationCap className="h-6 w-6" />
            </div>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-headline text-lg font-semibold">Primeiros Passos</span>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
            {links.map((link) => (
                <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                        href={link.href}
                        isActive={pathname.startsWith(link.href) && (link.href !== `/${role}` || pathname === `/${role}`)}
                        tooltip={{ children: link.label }}
                        className="justify-start"
                    >
                      <div className="flex gap-2 items-center">
                        <link.icon className="h-5 w-5" />
                        <span className="group-data-[collapsible=icon]:hidden">{link.label}</span>
                      </div>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-2">
         <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton href="/login" tooltip={{ children: "Sair" }} className="justify-start text-red-500 hover:bg-red-500/10 hover:text-red-600">
                  <div className="flex gap-2 items-center">
                    <LogOut className="h-5 w-5" />
                    <span className="group-data-[collapsible=icon]:hidden">Sair</span>
                  </div>
                </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
