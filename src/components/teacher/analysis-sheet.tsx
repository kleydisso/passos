'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  suggestLearningInterventions,
  SuggestLearningInterventionsOutput,
} from '@/ai/flows/suggest-learning-interventions';
import { AnalyzeStudentPerformanceOutput } from '@/ai/flows/analyze-student-performance';
import { useState } from 'react';
import { Loader2, Sparkles, Lightbulb, TriangleAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type StudentInfo = {
  id: string;
  name: string;
  performanceData: string;
};

interface AnalysisSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  student: StudentInfo;
  initialAnalysis: AnalyzeStudentPerformanceOutput | null;
}

export function AnalysisSheet({
  isOpen,
  onOpenChange,
  student,
  initialAnalysis,
}: AnalysisSheetProps) {
  const [interventions, setInterventions] =
    useState<SuggestLearningInterventionsOutput | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();

  const handleSuggestInterventions = async () => {
    setIsSuggesting(true);
    setInterventions(null);
    try {
      const result = await suggestLearningInterventions({
        studentName: student.name,
        performanceData: student.performanceData,
      });
      setInterventions(result);
    } catch (error) {
      console.error('Failed to suggest interventions:', error);
      toast({
        variant: 'destructive',
        title: 'Erro na Sugestão',
        description:
          'Não foi possível gerar sugestões de intervenção. Tente novamente.',
      });
    } finally {
      setIsSuggesting(false);
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    onOpenChange(open);
    if (!open) {
        setInterventions(null);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-headline text-2xl">
            Análise de IA para {student.name}
          </SheetTitle>
          <SheetDescription>
            Resultados gerados por IA com base nos dados de desempenho do aluno.
          </SheetDescription>
        </SheetHeader>
        <div className="py-6 space-y-6">
            {!initialAnalysis ? (
                <div className="flex items-center justify-center h-40">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <Alert variant={initialAnalysis.isDeclining ? "destructive" : "default"}>
                    {initialAnalysis.isDeclining ? <TriangleAlert className="h-4 w-4" /> : <Lightbulb className="h-4 w-4" />}
                    <AlertTitle>
                        {initialAnalysis.isDeclining ? "Desempenho em Declínio Detectado" : "Desempenho Estável"}
                    </AlertTitle>
                    <AlertDescription>
                        {initialAnalysis.suggestedInterventions}
                    </AlertDescription>
                </Alert>
            )}

            <Separator />

            <div>
                <h3 className="text-lg font-semibold mb-2">Plano de Ação</h3>
                {interventions ? (
                    <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                        <div>
                            <h4 className="font-semibold">Intervenções Sugeridas:</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{interventions.suggestedInterventions}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold">Justificativa:</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{interventions.reasoning}</p>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-sm text-muted-foreground p-4 border border-dashed rounded-lg">
                        Clique abaixo para gerar um plano de ação detalhado.
                    </div>
                )}
            </div>

        </div>
        <SheetFooter>
          <Button
            onClick={handleSuggestInterventions}
            disabled={isSuggesting || !initialAnalysis}
            className="w-full"
          >
            {isSuggesting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Sugerir Intervenções Detalhadas
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
