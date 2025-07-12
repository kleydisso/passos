
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BarChart2, TrendingUp, TrendingDown, Award, Percent, Users, School } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// --- TIPOS ---
type Student = {
    id: number;
    name: string;
    grade: string;
    status: string;
};

type ClassData = {
    name: string;
    students: Student[];
};

export type ExamData = {
    title: string;
    classes: Record<string, ClassData>;
};

interface ExamResultsClientProps {
    exam: ExamData;
}


// --- FUNÇÕES UTILITÁRIAS ---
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

// --- COMPONENTES ---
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

export function ExamResultsClient({ exam }: ExamResultsClientProps) {
  const classIds = Object.keys(exam.classes);
  
  const [selectedClassId, setSelectedClassId] = useState<string>(classIds.length > 1 ? '' : classIds[0]);

  const allStudents = classIds.flatMap(id => exam.classes[id].students);
  const generalStats = calculateStats(allStudents);
  const totalStudents = allStudents.length;

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
  }

  const selectedClassData = selectedClassId ? exam.classes[selectedClassId] : null;

  return (
    <>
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
                                <SelectItem key={id} value={id}>{exam.classes[id].name}</SelectItem>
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
    </>
  );
}

