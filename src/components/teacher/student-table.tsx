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

const studentsData: Student[] = [];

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
            {studentsData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  Nenhum aluno encontrado nesta turma.
                </TableCell>
              </TableRow>
            ) : studentsData.map((student) => (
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
