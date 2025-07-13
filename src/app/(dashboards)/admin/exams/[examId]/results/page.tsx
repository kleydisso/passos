import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ExamResultsClient, type ExamData } from '@/components/admin/exam-results-client';
import { getExamById } from '@/services/exams';
import { getStudentsByClassWithGrades } from '@/services/grades';

// Função para buscar e formatar os resultados do exame
async function getExamResultsData(examId: string): Promise<ExamData | null> {
    const exam = await getExamById(examId);
    if (!exam) return null;

    const classesData: Record<string, { name: string; students: any[] }> = {};

    for (const classId of exam.targetClasses) {
        // Supondo que você tenha uma forma de obter o nome da turma pelo ID
        // Isso pode vir de outro serviço ou ser adicionado ao tipo Exam.
        const students = await getStudentsByClassWithGrades(classId, examId);
        classesData[classId] = {
            name: `Turma ${classId}`, // Placeholder - idealmente buscar o nome real da turma
            students: students.map(s => ({
                id: s.id,
                name: s.name,
                grade: s.grade,
                status: s.grade ? (parseFloat(s.grade) >= 6 ? 'Aprovado' : (parseFloat(s.grade) >= 4 ? 'Recuperação' : 'Reprovado')) : 'Pendente'
            }))
        };
    }

    return {
        title: exam.title,
        classes: classesData
    };
}


export default async function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId;
  const examResultsData = await getExamResultsData(examId);

  if (!examResultsData) {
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
            <p className="text-muted-foreground">{examResultsData.title}</p>
        </div>
      </div>
      <ExamResultsClient exam={examResultsData} />
    </div>
  );
}
