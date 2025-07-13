
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import type { Exam } from '@/types';

interface ExamPreviewClientProps {
    exam: Exam;
}

export function ExamPreviewClient({ exam }: ExamPreviewClientProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
    const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, string>>({});
    const [isFinished, setIsFinished] = React.useState(false);

    const currentQuestion = exam.questions[currentQuestionIndex];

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

    const handleFinish = () => {
        // Apenas para simulação, não salva nada
        setIsFinished(true);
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
                     <Button onClick={() => { setIsFinished(false); setSelectedAnswers({}); setCurrentQuestionIndex(0); }}>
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
                        <p className="font-bold text-lg text-primary">Tempo Restante</p>
                        <p className="text-sm text-muted-foreground">{exam.duration}:00</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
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
