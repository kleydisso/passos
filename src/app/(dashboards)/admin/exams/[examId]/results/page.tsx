
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ExamResultsClient, type ExamData } from '@/components/admin/exam-results-client';

// --- DADOS DE SIMULAÇÃO (SERVER-SIDE) ---
const studentResults = {
  classA: [
    { id: 1, name: 'João Silva', grade: '9.5', status: 'Aprovado' },
    { id: 2, name: 'Maria Oliveira', grade: '10.0', status: 'Aprovado' },
    { id: 3, name: 'Carlos Pereira', grade: '7.0', status: 'Aprovado' },
    { id: 4, name: 'Ana Costa', grade: '4.5', status: 'Reprovado' },
    { id: 5, name: 'Pedro Martins', grade: '8.2', status: 'Aprovado' },
  ],
  classB: [
    { id: 6, name: 'Beatriz Lima', grade: '9.0', status: 'Aprovado' },
    { id: 7, name: 'Lucas Souza', grade: '5.5', status: 'Recuperação' },
    { id: 8, name: 'Fernanda Alves', grade: '8.0', status: 'Aprovado' },
    { id: 9, name: 'Ricardo Dias', grade: '3.0', status: 'Reprovado' },
  ],
  classC: [
    { id: 10, name: 'Julia Santos', grade: '8.8', status: 'Aprovado' },
    { id: 11, name: 'Marcos Andrade', grade: '7.1', status: 'Aprovado' },
  ]
};

const examsData: Record<string, ExamData> = {
    exam1: {
        title: "Prova de Matemática - 1º Trimestre",
        classes: {
            '3A': { name: 'Turma 3º A', students: studentResults.classA },
            '3B': { name: 'Turma 3º B', students: studentResults.classB },
        }
    },
    exam2: {
        title: "Teste de História - Unidade 2",
        classes: {
            '1A': { name: 'Turma 1º A', students: studentResults.classC },
        }
    },
    exam4: {
        title: "Avaliação de Português - Verbos",
         classes: {
            '2A': { name: 'Turma 2º A', students: studentResults.classB },
        }
    },
    exam5: {
        title: "Simulado de Geografia",
        classes: {
            '3A': { name: 'Turma 3º A', students: studentResults.classA },
            '3B': { name: 'Turma 3º B', students: studentResults.classB },
            '3C': { name: 'Turma 3º C', students: studentResults.classC },
        }
    }
};

type ExamId = keyof typeof examsData;

export default async function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId as ExamId;
  const exam = examsData[examId] || examsData['exam1']; // Fallback

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Link href="/admin/exams" passHref>
            <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Resultados da Avaliação</h1>
            <p className="text-muted-foreground">{exam.title}</p>
        </div>
      </div>
      <ExamResultsClient exam={exam} />
    </div>
  );
}
