
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BarChart2, TrendingUp, TrendingDown, Award, Percent, Users, School } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// --- DADOS DE SIMULAÇÃO ---
const studentResults = {
  classA: [
    { id: 1, name: 'João Silva', grade: '9.5', status: 'Aprovado' },
    { id: 2, name: 'Maria Oliveira', grade: '10.0', status: 'Aprovado' },
    { id: 3, name: 'Carlos Pereira', grade: '7.0', status: 'Aprovado' },
    { id: 4, name: 'Ana Costa', grade: '4.5', status: 'Reprovado' },
    { id: 5, name: 'Pedro Martins', grade: '8.2', status: 'Aprovado' },
  ],
  classB: [
    { id: 6, name: 'Beatriz Lima', grade: '9.0', status: 'Aprovado' },
    { id: 7, name: 'Lucas Souza', grade: '5.5', status: 'Recuperação' },
    { id: 8, name: 'Fernanda Alves', grade: '8.0', status: 'Aprovado' },
    { id: 9, name: 'Ricardo Dias', grade: '3.0', status: 'Reprovado' },
  ],
  classC: [
    { id: 10, name: 'Julia Santos', grade: '8.8', status: 'Aprovado' },
    { id: 11, name: 'Marcos Andrade', grade: '7.1', status: 'Aprovado' },
  ]
};

const examsData = {
    exam1: {
        title: "Prova de Matemática - 1º Trimestre",
        classes: {
            '3A': { name: 'Turma 3º A', students: studentResults.classA },
            '3B': { name: 'Turma 3º B', students: studentResults.classB },
        }
    },
    exam2: {
        title: "Teste de História - Unidade 2",
        classes: {
            '1A': { name: 'Turma 1º A', students: studentResults.classC },
        }
    },
    exam4: {
        title: "Avaliação de Português - Verbos",
         classes: {
            '2A': { name: 'Turma 2º A', students: studentResults.classB },
        }
    },
    exam5: {
        title: "Simulado de Geografia",
        classes: {
            '3A': { name: 'Turma 3º A', students: studentResults.classA },
            '3B': { name: 'Turma 3º B', students: studentResults.classB },
            '3C': { name: 'Turma 3º C', students: studentResults.classC },
        }
    }
};

type ExamId = keyof typeof examsData;

const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Aprovado': return 'default';
      case 'Reprovado': return 'destructive';
      case 'Recuperação': return 'secondary';
      default: return 'outline';
    }
};

const calculateStats = (students: { grade: string }[]) => {
    if (students.length === 0) return { average: 'N/A', highest: 'N/A', lowest: 'N/A', passRate: 'N/A' };
    const grades = students.map(s => parseFloat(s.grade));
    const average = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1);
    const highest = Math.max(...grades).toFixed(1);
    const lowest = Math.min(...grades).toFixed(1);
    const passRate = ((grades.filter(g => g >= 6).length / grades.length) * 100).toFixed(0) + '%';
    return { average, highest, lowest, passRate };
};

const GeneralStats = ({ stats, totalStudents }: { stats: any, totalStudents: number }) => (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
            <Users className="h-8 w-8 text-primary mb-2" />
            <p className="text-2xl font-bold">{totalStudents}</p>
            <p className="text-sm text-muted-foreground">Total de Alunos</p>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
            <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
            <p className="text-2xl font-bold">{stats.average}</p>
            <p className="text-sm text-muted-foreground">Média Geral</p>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
            <Award className="h-8 w-8 text-amber-500 mb-2" />
            <p className="text-2xl font-bold">{stats.highest}</p>
            <p className="text-sm text-muted-foreground">Maior Nota</p>
        </div>
        <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
            <TrendingDown className="h-8 w-8 text-red-500 mb-2" />
            <p className="text-2xl font-bold">{stats.lowest}</p>
            <p className="text-sm text-muted-foreground">Menor Nota</p>
        </div>
         <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
            <Percent className="h-8 w-8 text-blue-500 mb-2" />
            <p className="text-2xl font-bold">{stats.passRate}</p>
            <p className="text-sm text-muted-foreground">Aprovação Geral</p>
        </div>
    </div>
);

const ClassResults = ({ classData }: { classData: { name: string, students: any[] } }) => {
    const stats = calculateStats(classData.students);
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <School className="h-6 w-6 text-primary" />
                    Resultados - {classData.name}
                </CardTitle>
                <CardDescription>Desempenho detalhado dos alunos desta turma.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
                    <div className="p-4 bg-muted rounded-lg"><p className="text-xl font-bold">{stats.average}</p><p className="text-xs text-muted-foreground">Média</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-xl font-bold">{stats.highest}</p><p className="text-xs text-muted-foreground">Maior Nota</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-xl font-bold">{stats.lowest}</p><p className="text-xs text-muted-foreground">Menor Nota</p></div>
                    <div className="p-4 bg-muted rounded-lg"><p className="text-xl font-bold">{stats.passRate}</p><p className="text-xs text-muted-foreground">Aprovação</p></div>
                </div>
                <Table>
                    <TableHeader><TableRow><TableHead>Aluno</TableHead><TableHead className="text-center">Nota</TableHead><TableHead className="text-right">Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {classData.students.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell className="font-medium">{student.name}</TableCell>
                                <TableCell className="text-center">{student.grade}</TableCell>
                                <TableCell className="text-right"><Badge variant={getStatusVariant(student.status)}>{student.status}</Badge></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

export default function ExamResultsPage({ params }: { params: { examId: string } }) {
  const examId = params.examId as ExamId;
  const exam = examsData[examId] || examsData['exam1']; // Fallback
  const classIds = Object.keys(exam.classes);
  
  const [selectedClassId, setSelectedClassId] = useState<string>(classIds.length > 1 ? '' : classIds[0]);

  const allStudents = classIds.flatMap(id => exam.classes[id as keyof typeof exam.classes].students);
  const generalStats = calculateStats(allStudents);
  const totalStudents = allStudents.length;

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
  }

  const selectedClassData = selectedClassId ? exam.classes[selectedClassId as keyof typeof exam.classes] : null;

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Link href="/admin/exams" passHref>
            <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Resultados da Avaliação</h1>
            <p className="text-muted-foreground">{exam.title}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <BarChart2 className="h-6 w-6 text-primary" />
                Estatísticas Gerais da Avaliação
            </CardTitle>
            <CardDescription>Visão geral do desempenho de todas as turmas que realizaram a avaliação.</CardDescription>
        </CardHeader>
        <CardContent>
            <GeneralStats stats={generalStats} totalStudents={totalStudents} />
        </CardContent>
        {classIds.length > 1 && (
            <CardFooter className="border-t pt-6">
                <div className="w-full md:w-1/3">
                    <Select onValueChange={handleClassChange} value={selectedClassId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione uma turma para ver os detalhes" />
                        </SelectTrigger>
                        <SelectContent>
                            {classIds.map(id => (
                                <SelectItem key={id} value={id}>{exam.classes[id as keyof typeof exam.classes].name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardFooter>
        )}
      </Card>
      
      {selectedClassData && (
        <>
            <Separator />
            <ClassResults classData={selectedClassData} />
        </>
      )}
    </div>
  );
}
