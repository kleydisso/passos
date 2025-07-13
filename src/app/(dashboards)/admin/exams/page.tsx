
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, PlusCircle, CheckCircle, Clock, XCircle, MoreVertical, BarChart2, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getExams } from '@/services/exams';
import type { Exam } from '@/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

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
    if (now >= exam.availability.from && now <= exam.availability.to) {
        return { text: 'Ativa', variant: 'default' };
    }
    return { text: 'Indisponível', variant: 'destructive' };
}

export default async function ExamsPage() {
  const allExams = await getExams();

  const exams = {
    active: allExams.filter(e => getStatusInfo(e).text === 'Ativa'),
    unavailable: allExams.filter(e => getStatusInfo(e).text === 'Indisponível'),
    notLaunched: allExams.filter(e => getStatusInfo(e).text === 'Não Lançada'),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link href="/admin" passHref>
                <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            </Link>
            <FileText className="h-8 w-8 text-primary" />
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Avaliações</h1>
                <p className="text-muted-foreground">Crie, visualize e gerencie as provas da plataforma.</p>
            </div>
        </div>
        <Link href="/admin/exams/create" passHref>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Criar Nova Avaliação
            </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="active">
            <div className="p-4 border-b">
                <TabsList>
                <TabsTrigger value="active">Ativas</TabsTrigger>
                <TabsTrigger value="unavailable">Indisponíveis</TabsTrigger>
                <TabsTrigger value="notLaunched">Não Lançadas</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="active" className="p-6 pt-0">
                <ExamTable exams={exams.active} />
            </TabsContent>
            <TabsContent value="unavailable" className="p-6 pt-0">
                <ExamTable exams={exams.unavailable} />
            </TabsContent>
            <TabsContent value="notLaunched" className="p-6 pt-0">
                <ExamTable exams={exams.notLaunched} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function ExamTable({ exams }: { exams: Exam[] }) {
    if (exams.length === 0) {
        return <div className="text-center text-muted-foreground py-16">Nenhuma avaliação encontrada nesta categoria.</div>
    }

    return (
        <div className="mt-4">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Título da Avaliação</TableHead>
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
                                    <Button variant="ghost" className="h-8 w-8 p-0" disabled={exam.status === 'notLaunched'}>
                                        <span className="sr-only">Abrir menu</span>
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                        <Link href={`/admin/exams/${exam.id}/results`} className="flex items-center w-full cursor-pointer">
                                        <BarChart2 className="mr-2 h-4 w-4" />
                                        Ver Resultados
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem disabled>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="text-red-600" disabled>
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
