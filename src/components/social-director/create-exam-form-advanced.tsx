'use client';

import * as React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon, PlusCircle, Trash2, X, Loader2, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Class } from '@/types';
import { addExam } from '@/services/exams';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

const alternativeSchema = z.object({
  text: z.string().min(1, 'O texto da alternativa é obrigatório.'),
});

const questionSchema = z.object({
  id: z.string(),
  questionText: z.string().min(1, 'O texto da pergunta é obrigatório.'),
  points: z.coerce.number().min(0.5, 'A pontuação deve ser de pelo menos 0.5.'),
  alternatives: z.array(alternativeSchema).min(2, 'São necessárias pelo menos 2 alternativas.').max(6, 'Máximo de 6 alternativas.'),
  correctAnswer: z.string().min(1, 'Selecione a alternativa correta.'),
});

const formSchema = z.object({
  title: z.string().min(3, 'O título da prova é obrigatório.'),
  targetClasses: z.array(z.string()).min(1, 'Selecione pelo menos uma turma.'),
  availability: z.object({
    from: z.date({ required_error: 'A data de início é obrigatória.' }),
    to: z.date({ required_error: 'A data de término é obrigatória.' }),
  }),
  duration: z.array(z.number()).length(1),
  questions: z.array(questionSchema).min(1, 'A prova deve ter pelo menos uma questão.').max(50, 'Máximo de 50 questões.'),
});

type FormValues = Omit<z.infer<typeof formSchema>, 'duration'> & { duration: number };

export function CreateExamForm({ availableClasses }: { availableClasses: Class[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      targetClasses: [],
      duration: [90],
      questions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  const watchQuestions = form.watch('questions');
  const totalPoints = watchQuestions.reduce((total, q) => total + (Number(q.points) || 0), 0);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
        const examData: FormValues = {
            ...values,
            duration: values.duration[0],
        };
        await addExam(examData);
        toast({
            title: 'Exame Criado com Sucesso!',
            description: `O exame "${values.title}" foi salvo como "Não Lançado".`,
        });
        router.push('/social-director/exams');
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Erro ao Criar Exame',
            description: 'Não foi possível salvar o exame. Tente novamente.',
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  const addQuestion = () => {
    if (fields.length < 50) {
      append({
        id: uuidv4(),
        questionText: '',
        points: 1,
        alternatives: [{ text: '' }, { text: '' }],
        correctAnswer: '0',
      });
    }
  };

  const addAlternative = (questionIndex: number) => {
    const alternatives = form.getValues(`questions.${questionIndex}.alternatives`);
    if (alternatives.length < 6) {
      const fieldArrayName = `questions.${questionIndex}.alternatives` as const;
      form.setValue(fieldArrayName, [...alternatives, { text: '' }]);
    }
  };

  const removeAlternative = (questionIndex: number, alternativeIndex: number) => {
    const alternatives = form.getValues(`questions.${questionIndex}.alternatives`);
    if (alternatives.length > 2) {
      const newAlternatives = alternatives.filter((_, i) => i !== alternativeIndex);
      form.setValue(`questions.${questionIndex}.alternatives`, newAlternatives);
      if (form.getValues(`questions.${questionIndex}.correctAnswer`) === alternativeIndex.toString()) {
        form.setValue(`questions.${questionIndex}.correctAnswer`, '0');
      }
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-6">
                 <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Título do Exame</FormLabel>
                        <FormControl>
                            <Input placeholder="Ex: Exame Global de Ciências" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="targetClasses"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Turmas</FormLabel>
                            <Select onValueChange={(value) => field.onChange(Array.from(new Set([...field.value, value])))} >
                                <FormControl>
                                <SelectTrigger>
                                     <SelectValue placeholder="Selecione as turmas para este exame" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {availableClasses.map(c => (
                                        <SelectItem key={c.id} value={c.id} disabled={field.value?.includes(c.id)}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex flex-wrap gap-2 pt-2">
                                {field.value.map(classId => {
                                    const className = availableClasses.find(c => c.id === classId)?.name;
                                    return (
                                        <div key={classId} className="flex items-center gap-1 bg-muted text-muted-foreground text-xs font-medium rounded-full px-2 py-1">
                                            {className}
                                            <button type="button" onClick={() => field.onChange(field.value.filter(id => id !== classId))} className="rounded-full hover:bg-muted-foreground/20">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="availability"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Período de Disponibilidade</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !field.value?.from && "text-muted-foreground"
                                )}
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value?.from ? (
                                    field.value.to ? (
                                    <>
                                        {format(field.value.from, "LLL dd, y", { locale: ptBR })} -{" "}
                                        {format(field.value.to, "LLL dd, y", { locale: ptBR })}
                                    </>
                                    ) : (
                                    format(field.value.from, "LLL dd, y", { locale: ptBR })
                                    )
                                ) : (
                                    <span>Escolha as datas</span>
                                )}
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={field.value?.from}
                                selected={{from: field.value?.from, to: field.value?.to}}
                                onSelect={field.onChange}
                                numberOfMonths={2}
                                locale={ptBR}
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Duração: {field.value[0]} minutos</FormLabel>
                        <FormControl>
                             <Slider
                                min={50}
                                max={180}
                                step={5}
                                value={field.value}
                                onValueChange={field.onChange}
                            />
                        </FormControl>
                        <FormDescription>De 50 minutos a 3 horas.</FormDescription>
                        </FormItem>
                    )}
                />
            </div>
            <div className="md:col-span-2 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Questões</h3>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm font-medium">Pontuação Total</p>
                            <p className="text-2xl font-bold text-primary">{totalPoints.toFixed(2)}</p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={addQuestion} disabled={fields.length >= 50}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Adicionar Questão
                        </Button>
                    </div>
                </div>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                    {fields.map((question, qIndex) => (
                        <Card key={question.id} className="relative">
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <span>Questão {qIndex + 1}</span>
                                     <Button type="button" variant="ghost" size="icon" onClick={() => remove(qIndex)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                     </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    <div className="md:col-span-4">
                                        <FormField
                                            control={form.control}
                                            name={`questions.${qIndex}.questionText`}
                                            render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Enunciado da Questão</FormLabel>
                                                <FormControl>
                                                <Textarea placeholder="Digite o enunciado..." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                            )}
                                        />
                                    </div>
                                     <div className="md:col-span-1">
                                        <FormField
                                            control={form.control}
                                            name={`questions.${qIndex}.points`}
                                            render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Pontos</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Award className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                        <Input type="number" step="0.5" placeholder="1.0" {...field} className="pl-8"/>
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                                
                                <FormField
                                    control={form.control}
                                    name={`questions.${qIndex}.correctAnswer`}
                                    render={({ field }) => (
                                        <FormItem className="space-y-3">
                                        <FormLabel>Alternativas (Marque a correta)</FormLabel>
                                        <FormControl>
                                            <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="space-y-1"
                                            >
                                                {form.watch(`questions.${qIndex}.alternatives`).map((alt, aIndex) => (
                                                     <FormField
                                                        key={`${question.id}-alt-${aIndex}`}
                                                        control={form.control}
                                                        name={`questions.${qIndex}.alternatives.${aIndex}.text`}
                                                        render={({ field: altField }) => (
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl>
                                                                <div className="flex items-center w-full gap-2">
                                                                    <RadioGroupItem value={aIndex.toString()} />
                                                                    <Input placeholder={`Alternativa ${String.fromCharCode(65 + aIndex)}`} {...altField} />
                                                                    {form.getValues(`questions.${qIndex}.alternatives`).length > 2 && (
                                                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeAlternative(qIndex, aIndex)}>
                                                                            <X className="h-4 w-4 text-muted-foreground"/>
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </FormControl>
                                                        </FormItem>
                                                      )}
                                                    />
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                    />
                                
                                <Button type="button" variant="outline" size="sm" onClick={() => addAlternative(qIndex)} disabled={form.getValues(`questions.${qIndex}.alternatives`).length >= 6}>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Adicionar Alternativa
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                    {fields.length === 0 && (
                        <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
                            <p>Nenhum questão adicionada.</p>
                            <p className="text-sm">Clique em "Adicionar Questão" para começar.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
        
        <Separator />
        
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled>Salvar como Rascunho</Button>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publicar Exame
            </Button>
        </div>
      </form>
    </Form>
  );
}
