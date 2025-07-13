import { PenSquare, ArrowLeft } from 'lucide-react';
import { GradeManagementClient } from '@/components/teacher/grade-management-client';
import { getDistricts } from '@/services/districts';
import { getClasses } from '@/services/classes';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// Simulação do cargo do usuário logado.
// Mude para 'diretor', 'coordenador', 'diretora-social', 'admin' ou 'professor' para testar as permissões.
const currentUserRole = 'diretora-social'; 

const getDashboardLink = (role: string) => {
    switch(role) {
        case 'admin':
        case 'diretor':
        case 'coordenador':
            return '/admin';
        case 'diretora-social':
            return '/social-director';
        case 'professor':
            return '/teacher';
        default:
            return '/';
    }
}


export default async function TeacherGradesPage() {
  const [districtsData, classesData] = await Promise.all([
    getDistricts(),
    getClasses() // Pegamos todas as turmas para filtrar no cliente
  ]);

  const classesByDistrict: Record<string, any[]> = {};
  classesData.forEach(cls => {
      if (!classesByDistrict[cls.districtId]) {
          classesByDistrict[cls.districtId] = [];
      }
      classesByDistrict[cls.districtId].push(cls);
  });
  
  const backLink = getDashboardLink(currentUserRole);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={backLink} passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <PenSquare className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Lançamento de Notas</h1>
          <p className="text-muted-foreground">Selecione o distrito e a turma para visualizar e lançar as notas dos alunos.</p>
        </div>
      </div>
      <GradeManagementClient
        districts={districtsData}
        classesByDistrict={classesByDistrict}
        userRole={currentUserRole}
      />
    </div>
  );
}
