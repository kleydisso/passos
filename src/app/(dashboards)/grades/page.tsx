
import { PenSquare, ArrowLeft, Eye } from 'lucide-react';
import { GradeManagementClient } from '@/components/teacher/grade-management-client';
import { getDistricts } from '@/services/districts';
import { getClasses } from '@/services/classes';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getDashboardLink } from '@/lib/utils';

// Simulação do cargo do usuário logado.
// Mude para 'diretor', 'coordenador', 'diretora-social', 'admin' ou 'professor' para testar as permissões.
const currentUserRole = 'diretor'; 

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
  const isReadOnly = ['diretora-social', 'secretario', 'diretor'].includes(currentUserRole);
  const title = isReadOnly ? "Visualização de Notas" : "Lançamento de Notas";
  const description = isReadOnly ? "Consulte as notas dos alunos por distrito e turma." : "Selecione o distrito e a turma para visualizar e lançar as notas dos alunos.";
  const Icon = isReadOnly ? Eye : PenSquare;


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={backLink} passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <Icon className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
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
