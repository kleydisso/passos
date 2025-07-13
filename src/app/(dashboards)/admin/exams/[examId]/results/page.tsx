import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ExamResultsClient, type ExamData } from '@/components/admin/exam-results-client';
import { getExamById } from '@/services/exams';

// --- DADOS DE SIMULAÇÃO (SERVER-SIDE) ---
const examsData: Record<string, ExamData> = {
  'exam-1': {
    title: 'Prova de Matemática - 1º Trimestre',
    classes: {
      'class-A': {
        name: 'Turma 3º A',
        students: [
          { id: 1, name: 'Ana Silva', grade: '8.5', status: 'Aprovado' },
          { id: 2, name: 'Bruno Costa', grade: '5.0', status: 'Recuperação' },
          { id: 3, name: 'Carla Dias', grade: '9.2', status: 'Aprovado' },
          { id: 4, name: 'Daniel Alves', grade: '4.1', status: 'Reprovado' },
        ],
      },
      'class-B': {
        name: 'Turma 3º B',
        students: [
          { id: 5, name: 'Eduarda Lima', grade: '7.0', status: 'Aprovado' },
          { id: 6, name: 'Felipe Souza', grade: '10.0', status: 'Aprovado' },
          { id: 7, name: 'Gabriela Melo', grade: '6.5', status: 'Aprovado' },
          { id: 8, name: 'Hugo Nogueira', grade: '3.0', status: 'Reprovado' },
        ],
      },
    },
  },
};


export default async function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId;
  const exam = await getExamById(examId); // TODO: A fonte de dados dos resultados deve ser diferente

  if (!exam) {
      return (
         <div className="space-y-6">
           <div className="flex items-center gap-4">
            <Link href="/admin/exams" passHref>
                <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
            </Link>
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight">Resultados da Avaliação</h1>
                <p className="text-muted-foreground">Avaliação não encontrada.</p>
            </div>
          </div>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            Não foi possível carregar os dados para esta avaliação.
          </div>
        </div>
      )
  }

  // A lógica de busca de resultados viria aqui. Por enquanto, usamos dados mock.
  const examResultsData = examsData['exam-1'];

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
      <ExamResultsClient exam={examResultsData} />
    </div>
  );
}
