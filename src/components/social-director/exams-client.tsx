
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, Clock, XCircle, MoreVertical, BarChart2, Pencil, Trash2, Rocket, Eye, PowerOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { launchExam, deleteExam, deactivateExam } from '@/services/exams';
import type { Exam } from '@/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

const getStatusIcon = (status: string) => {
    switch(status) {
        case 'Ativa': return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'Indisponível': return <XCircle className="h-4 w-4 text-red-500" />;
        case 'Não Lançada': return <Clock className="h-4 w-4 text-yellow-500" />;
        default: return null;
    }
}

const getStatusInfo = (exam: Exam): { text: 'Ativa' | 'Indisponível' | 'Não Lançada', variant: 'default' | 'destructive' | 'secondary' } => {
    const now = new Date();
    if (exam.status === 'notLaunched') {
        return { text: 'Não Lançada', variant: 'secondary' };
    }
    if (now >= exam.availability.from && now <= exam.availability.to && exam.status !== 'unavailable') {
        return { text: 'Ativa', variant: 'default' };
    }
    return { text: 'Indisponível', variant: 'destructive' };
}

export function ExamsClient({ initialExams }: { initialExams: Exam[] }) {
    const router = useRouter();
    const { toast } = useToast();
    const [exams, setExams] = React.useState(initialExams);
    const [examToDelete, setExamToDelete] = React.useState<Exam | null>(null);

    const handleLaunch = async (examId: string) => {
        try {
            await launchExam(examId);
            setExams(prev => prev.map(e => e.id === examId ? { ...e, status: 'available' } : e));
            toast({ title: 'Exame Lançado!', description: 'O exame agora está disponível para os alunos conforme as datas.' });
            router.refresh();
        } catch (error) {
            toast({ title: 'Erro', description: 'Não foi possível lançar o exame.', variant: 'destructive' });
        }
    };

    const handleDeactivate = async (examId: string) => {
        try {
            await deactivateExam(examId);
            setExams(prev => prev.map(e => e.id === examId ? { ...e, status: 'unavailable' } : e));
            toast({ title: 'Exame Desativado!', description: 'O exame foi movido para indisponíveis.' });
        } catch (error) {
            toast({ title: 'Erro', description: 'Não foi possível desativar o exame.', variant: 'destructive' });
        }
    }

    const handleDelete = async () => {
        if (!examToDelete) return;
        try {
            await deleteExam(examToDelete.id);
            setExams(prev => prev.filter(e => e.id !== examToDelete.id));
            toast({ title: 'Exame Excluído!', description: 'O exame foi removido com sucesso.' });
        } catch (error) {
             toast({ title: 'Erro', description: 'Não foi possível excluir o exame.', variant: 'destructive' });
        } finally {
            setExamToDelete(null);
        }
    }

    const examLists = {
        active: exams.filter(e => getStatusInfo(e).text === 'Ativa'),
        unavailable: exams.filter(e => getStatusInfo(e).text === 'Indisponível'),
        notLaunched: exams.filter(e => getStatusInfo(e).text === 'Não Lançada'),
    };

    return (
        <>
        <Tabs defaultValue="active">
            <div className="p-4 border-b">
                <TabsList>
                <TabsTrigger value="active">Ativos</TabsTrigger>
                <TabsTrigger value="unavailable">Indisponíveis</TabsTrigger>
                <TabsTrigger value="notLaunched">Não Lançados</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="active" className="p-6 pt-0">
                <ExamTable exams={examLists.active} onLaunch={handleLaunch} onDelete={setExamToDelete} onDeactivate={handleDeactivate}/>
            </TabsContent>
            <TabsContent value="unavailable" className="p-6 pt-0">
                <ExamTable exams={examLists.unavailable} onLaunch={handleLaunch} onDelete={setExamToDelete} onDeactivate={handleDeactivate} />
            </TabsContent>
            <TabsContent value="notLaunched" className="p-6 pt-0">
                <ExamTable exams={examLists.notLaunched} onLaunch={handleLaunch} onDelete={setExamToDelete} onDeactivate={handleDeactivate} />
            </TabsContent>
        </Tabs>

        <AlertDialog open={!!examToDelete} onOpenChange={(open) => !open && setExamToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso excluirá permanentemente o exame "{examToDelete?.title}" da plataforma.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setExamToDelete(null)}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Sim, excluir exame</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    );
}

function ExamTable({ exams, onLaunch, onDelete, onDeactivate }: { exams: Exam[], onLaunch: (id: string) => void, onDelete: (exam: Exam) => void, onDeactivate: (id: string) => void }) {
    if (exams.length === 0) {
        return <div className="text-center text-muted-foreground py-16">Nenhum exame encontrado nesta categoria.</div>
    }

    return (
        <div className="mt-4">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Título do Exame</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Turmas</TableHead>
                <TableHead>Data de Fim</TableHead>
                <TableHead className="text-right">Ações</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {exams.map((exam) => {
                    const status = getStatusInfo(exam);
                    return (
                        <TableRow key={exam.id}>
                            <TableCell className="font-medium">{exam.title}</TableCell>
                            <TableCell>
                                <Badge variant={status.variant} className="flex items-center gap-2 w-fit">
                                    {getStatusIcon(status.text)}
                                    {status.text}
                                </Badge>
                            </TableCell>
                            <TableCell>{exam.targetClasses.join(', ') || '-'}</TableCell>
                            <TableCell>{format(exam.availability.to, 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Abrir menu</span>
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                    {status.text === 'Não Lançada' && (
                                        <DropdownMenuItem onClick={() => onLaunch(exam.id)}>
                                            <Rocket className="mr-2 h-4 w-4" />
                                            Lançar Exame
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem asChild>
                                        <Link href={`/social-director/exams/${exam.id}/preview`} className="flex items-center w-full cursor-pointer">
                                            <Eye className="mr-2 h-4 w-4" />
                                            Visualizar
                                        </Link>
                                    </DropdownMenuItem>
                                    {status.text !== 'Não Lançada' && (
                                        <DropdownMenuItem asChild>
                                            <Link href={`/admin/exams/${exam.id}/results`} className="flex items-center w-full cursor-pointer">
                                                <BarChart2 className="mr-2 h-4 w-4" />
                                                Ver Resultados
                                            </Link>
                                        </DropdownMenuItem>
                                    )}
                                    {status.text === 'Ativa' && (
                                         <DropdownMenuItem onClick={() => onDeactivate(exam.id)}>
                                            <PowerOff className="mr-2 h-4 w-4" />
                                            Desativar
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem disabled>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => onDelete(exam)} className="text-red-600 focus:text-red-500">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Excluir
                                    </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
            </Table>
        </div>
    )
}
