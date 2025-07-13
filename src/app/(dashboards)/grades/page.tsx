import { PenSquare } from 'lucide-react';
import { GradeManagementClient } from '@/components/teacher/grade-management-client';
import { getDistricts } from '@/services/districts';
import { getClasses } from '@/services/classes';

// Simulação do cargo do usuário logado.
// Mude para 'diretor', 'coordenador', 'diretora-social', 'admin' ou 'professor' para testar as permissões.
const currentUserRole = 'admin'; 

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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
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
