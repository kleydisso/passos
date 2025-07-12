import { ClassManagementClient } from '@/components/admin/class-management-client';
import { ArrowLeft, School2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Dados de simulação para as turmas, distritos e professores
const districtsData = [
  { id: 'dist1', name: 'Escola Modelo de Inovação' },
  { id: 'dist2', name: 'Colégio Futuro Brilhante' },
  { id: 'dist3', name: 'Centro Educacional Aprender Mais' },
];

const teachersData = [
  { id: 'teach1', name: 'Prof. Alan Turing' },
  { id: 'teach2', name: 'Prof.ª Ada Lovelace' },
  { id: 'teach3', name: 'Prof. Guido van Rossum' },
  { id: 'teach4', name: 'Prof. Machado de Assis' },
];

const classesData = [
  {
    id: 'class1',
    name: 'Turma 3º A',
    districtId: 'dist1',
    teacherId: 'teach1',
    studentCount: 35,
  },
  {
    id: 'class2',
    name: 'Turma 1º A',
    districtId: 'dist2',
    teacherId: 'teach2',
    studentCount: 28,
  },
  {
    id: 'class3',
    name: 'Turma 2º B',
    districtId: 'dist3',
    teacherId: 'teach3',
    studentCount: 31,
  },
  {
    id: 'class4',
    name: 'Turma 3º B',
    districtId: 'dist1',
    teacherId: 'teach1',
    studentCount: 32,
  },
];

export default function AdminClassesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" passHref>
          <Button variant="outline" size="icon" aria-label="Voltar para o painel">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <School2 className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Turmas</h1>
          <p className="text-muted-foreground">Crie, edite e organize as turmas de cada distrito.</p>
        </div>
      </div>
      <ClassManagementClient
        initialClasses={classesData}
        districts={districtsData}
        teachers={teachersData}
      />
    </div>
  );
}
