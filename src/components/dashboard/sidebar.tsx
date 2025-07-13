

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
import { LogOut, LayoutDashboard, MessageSquare, BookOpen, Users, BarChart, Settings, GraduationCap, School, Shield, Building, FileText, School2, PenSquare, HeartHandshake, Eye } from 'lucide-react';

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


const roleIcons: { [key: string]: React.ElementType } = {
    student: GraduationCap,
    teacher: School,
    admin: Shield,
    'social-director': HeartHandshake,
};

const roleNames: { [key:string]: string } = {
    student: 'Aluno',
    teacher: 'Professor',
    admin: 'Super-Admin',
    'social-director': 'Dir. Social',
};

const getRoleFromPath = (path: string) => {
    const segments = path.split('/').filter(Boolean);
    
    if (segments.length > 0) {
        // This is a more direct check for the main role section
        switch (segments[0]) {
            case 'admin': return 'admin';
            case 'teacher': return 'teacher';
            case 'student': return 'student';
            case 'social-director': return 'social-director';
            default: break;
        }
    }
    
    // Fallback for shared pages, trying to infer from previous page.
    // This is a client-side only solution for hydration safety.
    if (typeof window !== 'undefined' && document.referrer) {
        try {
            const referrerPath = new URL(document.referrer).pathname;
            const referrerSegments = referrerPath.split('/').filter(Boolean);
            if (referrerSegments.length > 0) {
                 switch (referrerSegments[0]) {
                    case 'admin': return 'admin';
                    case 'social-director': return 'social-director';
                    case 'teacher': return 'teacher';
                    // Do not return student here, to let the current path take precedence
                }
            }
        } catch (e) {
            // Invalid URL in referrer, ignore.
        }
    }
    
    // Default if no referrer is available or doesn't match
    return 'student';
};


export function DashboardSidebar() {
  const pathname = usePathname();
  // We determine the role based on the URL segment, which is more robust.
  const role = getRoleFromPath(pathname);
  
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
