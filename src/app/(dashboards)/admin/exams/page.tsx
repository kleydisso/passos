
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, PlusCircle, CheckCircle, Clock, XCircle, MoreVertical, BarChart2, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const exams = {
  active: [
    { id: 'exam1', title: 'Prova de Matemática - 1º Trimestre', classes: ['3º A', '3º B'], status: 'Ativa', endDate: '25/07/2024' },
    { id: 'exam4', title: 'Avaliação de Português - Verbos', classes: ['2º A'], status: 'Ativa', endDate: '30/07/2024' },
  ],
  unavailable: [
     { id: 'exam2', title: 'Teste de História - Unidade 2', classes: ['1º A'], status: 'Indisponível', endDate: '15/07/2024' },
     { id: 'exam5', title: 'Simulado de Geografia', classes: ['3º A', '3º B', '3º C'], status: 'Indisponível', endDate: '10/06/2024' },
  ],
  notLaunched: [
     { id: 'exam3', title: 'Avaliação de Ciências - Sistema Solar', classes: [], status: 'Não Lançada', endDate: '-' },
     { id: 'exam6', title: 'Prova de Inglês - Present Perfect', classes: [], status: 'Não Lançada', endDate: '-' },
  ],
};

const getStatusIcon = (status: string) => {
    switch(status) {
        case 'Ativa': return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'Indisponível': return <XCircle className="h-4 w-4 text-red-500" />;
        case 'Não Lançada': return <Clock className="h-4 w-4 text-yellow-500" />;
        default: return null;
    }
}


export default function ExamsPage() {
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

function ExamTable({ exams }: { exams: { id: string, title: string, classes: string[], status: string, endDate: string }[] }) {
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
                {exams.map((exam) => (
                    <TableRow key={exam.id}>
                        <TableCell className="font-medium">{exam.title}</TableCell>
                        <TableCell>
                            <Badge variant={exam.status === 'Ativa' ? 'default' : exam.status === 'Indisponível' ? 'destructive' : 'secondary'} className="flex items-center gap-2 w-fit">
                                {getStatusIcon(exam.status)}
                                {exam.status}
                            </Badge>
                        </TableCell>
                        <TableCell>{exam.classes.join(', ') || '-'}</TableCell>
                        <TableCell>{exam.endDate}</TableCell>
                        <TableCell className="text-right">
                           <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0" disabled={exam.status === 'Não Lançada'}>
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
                                <DropdownMenuItem>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Excluir
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>
    )
}
