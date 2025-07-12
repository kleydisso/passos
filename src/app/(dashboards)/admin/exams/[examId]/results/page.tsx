
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ExamResultsClient, type ExamData } from '@/components/admin/exam-results-client';

// --- DADOS DE SIMULAÇÃO (SERVER-SIDE) ---
const examsData: Record<string, ExamData> = {};

type ExamId = keyof typeof examsData;

export default async function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId as ExamId;
  const exam = examsData[examId]; // Fallback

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
