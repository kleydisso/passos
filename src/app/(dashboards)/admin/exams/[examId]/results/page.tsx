import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BarChart2, TrendingUp, TrendingDown, Award, Percent } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const examResultsData = {
    exam1: {
        title: "Prova de Matemática - 1º Trimestre",
        stats: {
            average: '7.8',
            highest: '10.0',
            lowest: '4.5',
            passRate: '85%',
        },
        students: [
            { id: 1, name: 'João Silva', grade: '9.5', status: 'Aprovado' },
            { id: 2, name: 'Maria Oliveira', grade: '10.0', status: 'Aprovado' },
            { id: 3, name: 'Carlos Pereira', grade: '7.0', status: 'Aprovado' },
            { id: 4, name: 'Ana Costa', grade: '4.5', status: 'Reprovado' },
            { id: 5, name: 'Pedro Martins', grade: '8.2', status: 'Aprovado' },
        ],
    },
    exam2: {
        title: "Teste de História - Unidade 2",
        stats: {
            average: '6.5',
            highest: '9.0',
            lowest: '3.0',
            passRate: '70%',
        },
        students: [
            { id: 1, name: 'Beatriz Lima', grade: '9.0', status: 'Aprovado' },
            { id: 2, name: 'Lucas Souza', grade: '5.5', status: 'Recuperação' },
            { id: 3, name: 'Fernanda Alves', grade: '8.0', status: 'Aprovado' },
            { id: 4, name: 'Ricardo Dias', grade: '3.0', status: 'Reprovado' },
        ],
    },
};

type ExamId = keyof typeof examResultsData;

const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Aprovado': return 'default';
      case 'Reprovado': return 'destructive';
      case 'Recuperação': return 'secondary';
      default: return 'outline';
    }
};

export default function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId as ExamId;
  const results = examResultsData[examId] || examResultsData['exam1']; // Fallback to exam1 if ID is invalid

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Link href="/admin/exams" passHref>
            <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Resultados da Avaliação</h1>
            <p className="text-muted-foreground">{results.title}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <BarChart2 className="h-6 w-6 text-primary" />
                Estatísticas Gerais da Turma
            </CardTitle>
            <CardDescription>Visão geral do desempenho na avaliação.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
                    <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
                    <p className="text-2xl font-bold">{results.stats.average}</p>
                    <p className="text-sm text-muted-foreground">Média da Turma</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
                    <Award className="h-8 w-8 text-amber-500 mb-2" />
                    <p className="text-2xl font-bold">{results.stats.highest}</p>
                    <p className="text-sm text-muted-foreground">Maior Nota</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
                    <TrendingDown className="h-8 w-8 text-red-500 mb-2" />
                    <p className="text-2xl font-bold">{results.stats.lowest}</p>
                    <p className="text-sm text-muted-foreground">Menor Nota</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
                    <Percent className="h-8 w-8 text-blue-500 mb-2" />
                    <p className="text-2xl font-bold">{results.stats.passRate}</p>
                    <p className="text-sm text-muted-foreground">Aprovação</p>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Resultados Individuais</CardTitle>
          <CardDescription>Notas detalhadas de cada aluno que realizou a avaliação.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead className="text-center">Nota</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell className="text-center">{student.grade}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getStatusVariant(student.status)}>{student.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
