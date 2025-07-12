import { PenSquare } from 'lucide-react';
import { GradeManagementClient } from '@/components/teacher/grade-management-client';

// Dados de simulação removidos
const districtsData: any[] = [];
const classesData: Record<string, any[]> = {};
const studentsData: Record<string, any[]> = {};

// Simulação do cargo do usuário logado.
// Mude para 'diretor', 'coordenador', 'diretora-social', 'admin' ou 'professor' para testar as permissões.
const currentUserRole = 'admin'; 

export default function TeacherGradesPage() {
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
        classesByDistrict={classesData}
        studentsByClass={studentsData}
        userRole={currentUserRole}
      />
    </div>
  );
}
