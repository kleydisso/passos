'use client';
import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { analyzeStudentPerformance, AnalyzeStudentPerformanceOutput } from '@/ai/flows/analyze-student-performance';
import { useToast } from '@/hooks/use-toast';
import { AnalysisSheet } from './analysis-sheet';

type Student = {
    id: string;
    name: string;
    avatar: string;
    performanceData: string;
    status: 'Estável' | 'Melhorando' | 'Em Risco';
};

const studentsData: Student[] = [
  { id: '1', name: 'João Silva', avatar: 'https://placehold.co/100x100.png', performanceData: 'Notas: Matemática C, Ciências B. Frequência: 85%. João tem dificuldade em se concentrar durante as aulas e raramente entrega os deveres de casa a tempo.', status: 'Em Risco' },
  { id: '2', name: 'Maria Oliveira', avatar: 'https://placehold.co/100x100.png', performanceData: 'Notas: Matemática A, Ciências A. Frequência: 98%. Maria é uma aluna exemplar e participa ativamente.', status: 'Melhorando' },
  { id: '3', name: 'Carlos Pereira', avatar: 'https://placehold.co/100x100.png', performanceData: 'Notas: Matemática B, Ciências B. Frequência: 92%. Carlos mostra um desempenho consistente.', status: 'Estável' },
  { id: '4', name: 'Ana Costa', avatar: 'https://placehold.co/100x100.png', performanceData: 'Notas: Matemática B, Ciências C. Frequência: 88%. As notas de Ana caíram recentemente e ela parece desengajada.', status: 'Em Risco' },
];

export function StudentTable() {
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeStudentPerformanceOutput | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async (student: Student) => {
    setAnalyzingId(student.id);
    setAnalysisResult(null);
    setSelectedStudent(student);

    try {
      const result = await analyzeStudentPerformance({
        studentName: student.name,
        performanceData: student.performanceData,
        teacherContext: 'Professor dedicado em uma turma de 25 alunos, focado em metodologias ativas.',
      });
      setAnalysisResult(result);
      setIsSheetOpen(true);
    } catch (error) {
      console.error('Failed to analyze student performance:', error);
      toast({
        variant: 'destructive',
        title: 'Erro na Análise',
        description: 'Não foi possível analisar o desempenho do aluno. Tente novamente.',
      });
    } finally {
      setAnalyzingId(null);
    }
  };

  const getStatusVariant = (status: Student['status']) => {
    switch (status) {
      case 'Em Risco': return 'destructive';
      case 'Melhorando': return 'default';
      case 'Estável': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aluno</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studentsData.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={student.avatar} data-ai-hint="person portrait" />
                      <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{student.name}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant={getStatusVariant(student.status)}>{student.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => handleAnalyze(student)} disabled={analyzingId === student.id}>
                    {analyzingId === student.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <BrainCircuit className="mr-2 h-4 w-4" />
                    )}
                    Analisar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {selectedStudent && (
        <AnalysisSheet
            isOpen={isSheetOpen}
            onOpenChange={setIsSheetOpen}
            student={selectedStudent}
            initialAnalysis={analysisResult}
        />
      )}
    </>
  );
}
