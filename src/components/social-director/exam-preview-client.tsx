
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { Alert, AlertTitle } from '@/components/ui/alert';
import type { Exam } from '@/types';
import { cn } from '@/lib/utils';

interface ExamPreviewClientProps {
    exam: Exam;
}

export function ExamPreviewClient({ exam }: ExamPreviewClientProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
    const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, string>>({});
    const [isFinished, setIsFinished] = React.useState(false);
    
    // Timer state
    const [timeLeft, setTimeLeft] = React.useState(exam.duration * 60);
    const [warningMessage, setWarningMessage] = React.useState<string | null>(null);

    const currentQuestion = exam.questions[currentQuestionIndex];

    const handleFinish = React.useCallback(() => {
        setIsFinished(true);
    }, []);

    // Timer logic
    React.useEffect(() => {
        if (isFinished) return;

        const timer = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timer);
                    handleFinish();
                    return 0;
                }

                if (prevTime === 601) setWarningMessage("Atenção! Menos de 10 minutos restantes.");
                if (prevTime === 301) setWarningMessage("Atenção! Menos de 5 minutos restantes. A prova será enviada automaticamente.");
                if (prevTime <= 11) setWarningMessage(null); // Clear warnings for final countdown

                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isFinished, handleFinish]);


    const handleAnswerChange = (value: string) => {
        setSelectedAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < exam.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };


    if (isFinished) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="h-8 w-8 text-green-500"/>
                        Visualização Concluída
                    </CardTitle>
                    <CardDescription>
                        Esta é apenas uma simulação. Nenhuma resposta foi salva. Você pode voltar e refazer a visualização a qualquer momento.
                    </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                     <p className="text-muted-foreground mb-4">Você respondeu {Object.keys(selectedAnswers).length} de {exam.questions.length} questões.</p>
                     <Button onClick={() => { 
                         setIsFinished(false); 
                         setSelectedAnswers({}); 
                         setCurrentQuestionIndex(0); 
                         setTimeLeft(exam.duration * 60);
                         setWarningMessage(null);
                    }}>
                        Refazer Visualização
                     </Button>
                </CardContent>
            </Card>
        );
    }


    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>Questão {currentQuestionIndex + 1} de {exam.questions.length}</CardTitle>
                        <CardDescription>
                            Pontuação: {currentQuestion.points}
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-lg flex items-center justify-end gap-2"
                           style={{ color: timeLeft <= 10 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))', transition: 'color 0.3s' }}
                        >
                            <Clock className="h-5 w-5"/> Tempo Restante
                        </p>
                        <p className={cn("text-2xl font-mono font-semibold", timeLeft <= 10 && "text-destructive animate-pulse")}>
                           {formatTime(timeLeft)}
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {warningMessage && (
                    <Alert variant="destructive" className="mb-4">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>{warningMessage}</AlertTitle>
                    </Alert>
                )}
                {timeLeft <= 10 && (
                     <Alert variant="destructive" className="mb-4 text-center">
                        <AlertTitle className="text-xl">Contagem Regressiva: {timeLeft}</AlertTitle>
                    </Alert>
                )}
                <div className="p-4 border rounded-lg bg-muted/20 min-h-24">
                    <p className="whitespace-pre-wrap">{currentQuestion.questionText}</p>
                </div>
                <Separator className="my-6" />
                <div>
                    <h3 className="font-semibold mb-4">Alternativas</h3>
                     <RadioGroup 
                        value={selectedAnswers[currentQuestion.id] || ''} 
                        onValueChange={handleAnswerChange}
                        className="space-y-4"
                     >
                        {currentQuestion.alternatives.map((alt, index) => (
                             <div key={index} className="flex items-center space-x-3">
                                <RadioGroupItem value={index.toString()} id={`${currentQuestion.id}-alt-${index}`} />
                                <Label htmlFor={`${currentQuestion.id}-alt-${index}`} className="font-normal text-base flex-1">
                                    <div className="p-3 border rounded-md hover:bg-muted/50 has-[input:checked]:bg-primary/10 has-[input:checked]:border-primary cursor-pointer">
                                        <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
                                        {alt.text}
                                    </div>
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
            </CardContent>
            <CardFooter className="justify-between">
                <Button variant="outline" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Anterior
                </Button>
                {currentQuestionIndex < exam.questions.length - 1 ? (
                    <Button onClick={handleNext}>
                        Próxima
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                ) : (
                    <Button onClick={handleFinish} className="bg-green-600 hover:bg-green-700">
                        <CheckCircle className="mr-2 h-4 w-4"/>
                        Finalizar Visualização
                    </Button>
                )}
            </CardFooter>
             <div className="p-4 border-t text-center text-sm text-amber-600 bg-amber-50 rounded-b-lg flex items-center justify-center gap-2">
                <AlertCircle className="h-4 w-4"/>
                Este é um modo de visualização. As respostas não serão salvas.
            </div>
        </Card>
    );
}
