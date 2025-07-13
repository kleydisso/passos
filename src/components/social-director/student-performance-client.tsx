// src/components/social-director/student-performance-client.tsx
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Search, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { District, Class, Exam } from '@/types';
import { getStudentsByClassWithGrades } from '@/services/grades';

// --- TIPOS ---
type StudentWithGrade = { id: string; name: string; grade: string | null };

interface StudentPerformanceClientProps {
  districts: District[];
  classesByDistrict: Record<string, Class[]>;
  exams: Exam[];
}

const getGradeStatus = (grade: string | null): { text: string, variant: "default" | "secondary" | "destructive" } => {
    if (grade === null) return { text: 'Pendente', variant: 'secondary' };
    const gradeValue = parseFloat(grade);
    if (gradeValue <= 1) return { text: 'Desempenho Baixo', variant: 'destructive' };
    if (gradeValue < 3) return { text: 'Recuperação', variant: 'secondary' };
    return { text: 'Regular', variant: 'default' };
}

export function StudentPerformanceClient({
  districts,
  classesByDistrict,
  exams,
}: StudentPerformanceClientProps) {
  const [selectedDistrict, setSelectedDistrict] = React.useState<string>('');
  const [selectedClass, setSelectedClass] = React.useState<string>('');
  const [students, setStudents] = React.useState<StudentWithGrade[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isLoadingStudents, setIsLoadingStudents] = React.useState(false);
  const [selectedExam, setSelectedExam] = React.useState<string>('');

  const { toast } = useToast();

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass('');
    setStudents([]);
  };

  const handleClassChange = (classId: string) => {
    if (!classId) return;
    setSelectedClass(classId);
    if (selectedExam) {
        fetchStudentData(classId, selectedExam);
    }
  };
  
  const handleExamChange = (examId: string) => {
    if (!examId) return;
    setSelectedExam(examId);
    if (selectedClass) {
        fetchStudentData(selectedClass, examId);
    }
  }

  const fetchStudentData = async (classId: string, examId: string) => {
    setIsLoadingStudents(true);
    try {
        const fetchedStudents = await getStudentsByClassWithGrades(classId, examId);
        setStudents(fetchedStudents);
    } catch (error) {
        toast({ title: "Erro", description: "Não foi possível carregar os alunos.", variant: "destructive" });
    } finally {
        setIsLoadingStudents(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select value={selectedDistrict} onValueChange={handleDistrictChange}>
                  <SelectTrigger>
                  <SelectValue placeholder="1. Selecione um Distrito" />
                  </SelectTrigger>
                  <SelectContent>
                  {districts.map(d => (
                      <SelectItem key={d.id} value={d.id}>
                      {d.name}
                      </SelectItem>
                  ))}
                  </SelectContent>
              </Select>
              <Select value={selectedClass} onValueChange={handleClassChange} disabled={!selectedDistrict}>
                  <SelectTrigger>
                  <SelectValue placeholder="2. Selecione uma Turma" />
                  </SelectTrigger>
                  <SelectContent>
                  {(classesByDistrict[selectedDistrict] || []).map(c => (
                      <SelectItem key={c.id} value={c.id}>
                      {c.name}
                      </SelectItem>
                  ))}
                  </SelectContent>
              </Select>
               <Select value={selectedExam} onValueChange={handleExamChange} disabled={!selectedClass}>
                  <SelectTrigger>
                  <SelectValue placeholder="3. Selecione uma Avaliação" />
                  </SelectTrigger>
                  <SelectContent>
                  {exams.map(e => (
                      <SelectItem key={e.id} value={e.id}>
                      {e.title}
                      </SelectItem>
                  ))}
                  </SelectContent>
              </Select>
            </div>
            <CardDescription>
                Selecione um distrito, uma turma e uma avaliação para ver o desempenho dos alunos.
            </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {selectedClass && selectedExam ? (
          <>
            <div className="flex items-center justify-between mb-4 gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Pesquisar aluno..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Aluno</TableHead>
                    <TableHead className="text-center w-[120px]">Nota</TableHead>
                    <TableHead className="text-center w-[180px]">Status do Desempenho</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingStudents ? (
                     <TableRow><TableCell colSpan={3} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                  ) : filteredStudents.length > 0 ? filteredStudents.map(student => {
                     const status = getGradeStatus(student.grade);
                     return (
                        <TableRow key={student.id}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={'https://placehold.co/100x100.png'} data-ai-hint="person portrait" />
                                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{student.name}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            {student.grade !== null ? (
                            <Badge variant="default">{student.grade}</Badge>
                            ) : (
                            <span className="text-muted-foreground">--</span>
                            )}
                        </TableCell>
                        <TableCell className="text-center">
                            <Badge variant={status.variant}>{status.text}</Badge>
                        </TableCell>
                        </TableRow>
                     )
                    }) : (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center py-12 text-muted-foreground">
                                <p>Nenhum aluno encontrado para os critérios selecionados.</p>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
              </Table>
            </div>
          </>
        ) : (
            <div className="text-center py-12 text-muted-foreground">
                <p>Por favor, selecione um distrito, turma e avaliação para ver a lista de alunos.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
