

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
import { LogOut, LayoutDashboard, MessageSquare, BookOpen, Users, BarChart, Settings, GraduationCap, School, Shield, Building, FileText, School2, PenSquare, HeartHandshake, Eye, UserCog, Briefcase } from 'lucide-react';
import * as React from 'react';
import { getUserById } from '@/services/users';

const studentLinks = [
  { href: '/student', label: 'Painel', icon: LayoutDashboard },
  { href: '/student/courses', label: 'Cursos', icon: BookOpen },
  { href: '/student/chat', label: 'Chat', icon: MessageSquare },
];

const teacherLinks = [
  { href: '/teacher', label: 'Painel', icon: LayoutDashboard },
  { href: '/teacher/students', label: 'Alunos', icon: Users },
  { href: '/grades', label: 'Lançar Notas', icon: PenSquare },
  { href: '/teacher/chat', label: 'Chat', icon: MessageSquare },
];

const adminLinks = [
  { href: '/admin', label: 'Painel', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Usuários', icon: Users },
  { href: '/admin/districts', label: 'Distritos', icon: Building },
  { href: '/admin/classes', label: 'Turmas', icon: School2 },
  { href: '/admin/courses', label: 'Cursos', icon: BookOpen },
  { href: '/admin/exams', label: 'Avaliações', icon: FileText },
  { href: '/grades', label: 'Lançar Notas', icon: PenSquare },
  { href: '/admin/analytics', label: 'Análises', icon: BarChart },
];

const socialDirectorLinks = [
    { href: '/social-director', label: 'Painel', icon: LayoutDashboard },
    { href: '/social-director/users', label: 'Professores e Alunos', icon: Users },
    { href: '/social-director/students', label: 'Desempenho', icon: Users },
    { href: '/social-director/analytics', label: 'Análises', icon: BarChart },
    { href: '/grades', label: 'Ver Notas', icon: Eye },
    { href: '/social-director/exams', label: 'Exames', icon: FileText },
];

const secretaryLinks = [
    { href: '/secretary', label: 'Painel', icon: LayoutDashboard },
    { href: '/secretary/users', label: 'Usuários', icon: Users },
    { href: '/secretary/classes', label: 'Turmas', icon: School2 },
    { href: '/secretary/analytics', label: 'Desempenho', icon: BarChart },
    { href: '/grades', label: 'Ver Notas', icon: Eye },
];

const directorLinks = [
    { href: '/director', label: 'Painel', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Professores e Alunos', icon: UserCog },
    { href: '/director/analytics', label: 'Análise de Desempenho', icon: BarChart },
    { href: '/grades', label: 'Visualização de Notas', icon: Eye },
    { href: '/director/exams', label: 'Avaliações', icon: FileText },
];


const roleIcons: { [key: string]: React.ElementType } = {
    student: GraduationCap,
    teacher: School,
    admin: Shield,
    'social-director': HeartHandshake,
    secretary: UserCog,
    director: Briefcase,
};

const roleNames: { [key:string]: string } = {
    student: 'Aluno',
    teacher: 'Professor',
    admin: 'Super-Admin',
    'social-director': 'Dir. Social',
    secretary: 'Secretário',
    director: 'Diretor',
};


export function DashboardSidebar() {
  const pathname = usePathname();
  const [role, setRole] = React.useState('student');

  React.useEffect(() => {
    const fetchUserRole = async () => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            const user = await getUserById(storedUserId);
            if (user) {
                switch(user.role) {
                    case 'Super-Administrador':
                        setRole('admin');
                        break;
                    case 'Diretor':
                    case 'Coordenador':
                        setRole('director');
                        break;
                    case 'Secretário':
                        setRole('secretary');
                        break;
                    case 'Diretora Social':
                        setRole('social-director');
                        break;
                    case 'Professor':
                        setRole('teacher');
                        break;
                    case 'Aluno':
                        setRole('student');
                        break;
                    default:
                        // Fallback to URL-based detection if role is unknown
                        const pathRole = pathname.split('/')[1];
                        setRole(pathRole || 'student');
                }
            }
        } else {
             // Fallback for when there's no user ID
            const pathRole = pathname.split('/')[1];
            setRole(pathRole || 'student');
        }
    };
    fetchUserRole();
  }, [pathname]);
  
  let links;
  switch (role) {
    case 'admin':
        links = adminLinks;
        break;
    case 'teacher':
        links = teacherLinks;
        break;
    case 'social-director':
        links = socialDirectorLinks;
        break;
    case 'secretary':
        links = secretaryLinks;
        break;
    case 'director':
        links = directorLinks;
        break;
    default:
        links = studentLinks;
        break;
  }
  
  const RoleIcon = roleIcons[role] || GraduationCap;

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
            {links.map((link) => {
                // More robust active check for nested routes
                const isActive = link.href === '/' + role ? pathname === link.href : pathname.startsWith(link.href);
                return (
                    <SidebarMenuItem key={link.href}>
                        <SidebarMenuButton
                            href={link.href}
                            isActive={isActive}
                            tooltip={{ children: link.label }}
                            className="justify-start"
                        >
                        <div className="flex gap-2 items-center">
                            <link.icon className="h-5 w-5" />
                            <span className="group-data-[collapsible=icon]:hidden">{link.label}</span>
                        </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                )
            })}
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
