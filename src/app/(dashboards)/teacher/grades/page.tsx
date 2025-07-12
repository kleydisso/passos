import { PenSquare } from 'lucide-react';
import { GradeManagementClient } from '@/components/teacher/grade-management-client';

// --- DADOS DE SIMULAÇÃO ---
const districtsData = [
  { id: 'dist1', name: 'Escola Modelo de Inovação' },
  { id: 'dist2', name: 'Colégio Futuro Brilhante' },
];

const classesData: Record<string, { id: string; name: string }[]> = {
  dist1: [
    { id: 'classA', name: 'Turma 3º A' },
    { id: 'classB', name: 'Turma 3º B' },
  ],
  dist2: [{ id: 'classC', name: 'Turma 1º A' }],
};

const studentsData: Record<string, { id: string; name: string; grade: string | null }[]> = {
  classA: [
    { id: 's1', name: 'João Silva', grade: '9.5' },
    { id: 's2', name: 'Maria Oliveira', grade: '10.0' },
    { id: 's3', name: 'Carlos Pereira', grade: '7.0' },
    { id: 's4', name: 'Ana Costa', grade: null },
    { id: 's5', name: 'Pedro Martins', grade: '8.2' },
  ],
  classB: [
    { id: 's6', name: 'Beatriz Lima', grade: null },
    { id: 's7', name: 'Lucas Souza', grade: '5.5' },
    { id: 's8', name: 'Fernanda Alves', grade: '8.0' },
    { id: 's9', name: 'Ricardo Dias', grade: null },
  ],
  classC: [
    { id: 's10', name: 'Julia Santos', grade: '8.8' },
    { id: 's11', name: 'Marcos Andrade', grade: '7.1' },
  ],
};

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
