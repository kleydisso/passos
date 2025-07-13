
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Eye } from 'lucide-react';
import { getExamById } from '@/services/exams';
import { ExamPreviewClient } from '@/components/social-director/exam-preview-client';

export default async function ExamPreviewPage({ params }: { params: { examId: string } }) {
  const examId = params.examId;
  const exam = await getExamById(examId);

  if (!exam) {
      return (
         <div className="space-y-6">
           <div className="flex items-center gap-4">
            <Link href="/social-director/exams" passHref>
                <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
            </Link>
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight">Visualizar Exame</h1>
                <p className="text-muted-foreground">Exame não encontrado.</p>
            </div>
          </div>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            Não foi possível carregar os dados para este exame.
          </div>
        </div>
      )
  }

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Link href="/social-director/exams">
            <Button variant="outline" size="icon" aria-label="Voltar para exames">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <Eye className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Visualizar Exame</h1>
            <p className="text-muted-foreground">Você está visualizando: <span className="font-semibold text-foreground">{exam.title}</span></p>
        </div>
      </div>
      <ExamPreviewClient exam={exam} />
    </div>
  );
}
