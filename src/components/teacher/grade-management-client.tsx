
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Check, Edit, Save, Search, X, Loader2, Eye } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { District, Class } from '@/types';
import { getStudentsByClassWithGrades, saveStudentGrade } from '@/services/grades';

// --- TIPOS ---
type UserRole = 'professor' | 'diretor' | 'coordenador' | 'admin' | 'diretora-social' | 'secretario';
type StudentWithGrade = { id: string; name: string; grade: string | null };

interface GradeManagementClientProps {
  districts: District[];
  classesByDistrict: Record<string, Class[]>;
  userRole: UserRole;
}

const getGradeStatus = (grade: string | null): { text: string, variant: "default" | "secondary" | "destructive" } => {
    if (grade === null) return { text: 'Pendente', variant: 'secondary' };
    const gradeValue = parseFloat(grade);
    if (gradeValue <= 1) return { text: 'Desempenho Baixo', variant: 'destructive' };
    if (gradeValue < 3) return { text: 'Recuperação', variant: 'secondary' };
    return { text: 'Regular', variant: 'default' };
}

export function GradeManagementClient({
  districts,
  classesByDistrict,
  userRole,
}: GradeManagementClientProps) {
  const [selectedDistrict, setSelectedDistrict] = React.useState<string>('');
  const [selectedClass, setSelectedClass] = React.useState<string>('');
  const [students, setStudents] = React.useState<StudentWithGrade[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [editingStudentId, setEditingStudentId] = React.useState<string | null>(null);
  const [currentGrade, setCurrentGrade] = React.useState<string>('');
  const [isLoadingStudents, setIsLoadingStudents] = React.useState(false);

  const { toast } = useToast();

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass('');
    setStudents([]);
    setEditingStudentId(null);
  };

  const handleClassChange = async (classId: string) => {
    if (!classId) return;
    setSelectedClass(classId);
    setEditingStudentId(null);
    setIsLoadingStudents(true);
    try {
        // Mock de ID do exame - em um app real, isso seria selecionável
        const examId = 'mock-exam-1'; 
        const fetchedStudents = await getStudentsByClassWithGrades(classId, examId);
        setStudents(fetchedStudents);
    } catch (error) {
        toast({ title: "Erro", description: "Não foi possível carregar os alunos.", variant: "destructive" });
    } finally {
        setIsLoadingStudents(false);
    }
  };

  const handleEditClick = (student: StudentWithGrade) => {
    const hasGrade = student.grade !== null;
    const isManagementRole = ['diretor', 'admin', 'coordenador'].includes(userRole);
    
    const canEdit = isManagementRole || (userRole === 'professor' && !hasGrade);

    if (canEdit) {
      setEditingStudentId(student.id);
      setCurrentGrade(student.grade || '');
    } else {
      toast({
        variant: 'destructive',
        title: 'Permissão Negada',
        description: 'Você não tem permissão para editar esta nota.',
      });
    }
  };

  const handleSaveGrade = async (studentId: string) => {
    const gradeValue = parseFloat(currentGrade.replace(',', '.'));
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 10) {
        toast({
            variant: 'destructive',
            title: 'Nota Inválida',
            description: 'Por favor, insira um valor numérico entre 0 e 10.',
        });
        return;
    }
    
    // Mock de ID do exame
    const examId = 'mock-exam-1'; 

    try {
        await saveStudentGrade(studentId, examId, gradeValue);
        setStudents(prev =>
        prev.map(s => (s.id === studentId ? { ...s, grade: gradeValue.toFixed(1) } : s))
        );
        toast({
        title: 'Nota Salva!',
        description: `A nota do aluno foi atualizada para ${gradeValue.toFixed(1)}.`,
        });
    } catch(e) {
        toast({ title: 'Erro', description: 'Não foi possível salvar a nota.', variant: 'destructive' });
    } finally {
        setEditingStudentId(null);
        setCurrentGrade('');
    }
  };
  
  const handleCancelEdit = () => {
    setEditingStudentId(null);
    setCurrentGrade('');
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const isReadOnly = ['diretora-social', 'secretario'].includes(userRole);

  return (
    <Card>
      <CardHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={selectedDistrict} onValueChange={handleDistrictChange}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um Distrito" />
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
              <SelectValue placeholder="Selecione uma Turma" />
            </SelectTrigger>
            <SelectContent>
              {(classesByDistrict[selectedDistrict] || []).map(c => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {selectedClass ? (
          <>
            <div className="relative mb-4">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar aluno..."
                className="pl-8"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Aluno</TableHead>
                    <TableHead className="text-center w-[120px]">Nota</TableHead>
                    <TableHead className="text-center w-[180px]">Status</TableHead>
                    {!isReadOnly && <TableHead className="text-right w-[150px]">Ações</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingStudents ? (
                     <TableRow><TableCell colSpan={isReadOnly ? 3 : 4} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                  ) : filteredStudents.length > 0 ? filteredStudents.map(student => {
                     const status = getGradeStatus(student.grade);
                     return (
                        <TableRow key={student.id}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={`https://placehold.co/100x100.png`} data-ai-hint="person portrait" />
                                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{student.name}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            {editingStudentId === student.id ? (
                            <Input
                                type="text"
                                className="text-center"
                                value={currentGrade}
                                onChange={(e) => setCurrentGrade(e.target.value)}
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveGrade(student.id);
                                    if (e.key === 'Escape') handleCancelEdit();
                                }}
                            />
                            ) : student.grade !== null ? (
                            <Badge variant="default">{student.grade}</Badge>
                            ) : (
                            <span className="text-muted-foreground">--</span>
                            )}
                        </TableCell>
                        <TableCell className="text-center">
                            <Badge variant={status.variant}>{status.text}</Badge>
                        </TableCell>
                        {!isReadOnly && (
                            <TableCell className="text-right">
                                {editingStudentId === student.id ? (
                                <div className="flex justify-end gap-2">
                                    <Button size="icon" variant="outline" onClick={() => handleSaveGrade(student.id)}>
                                    <Check className="h-4 w-4" />
                                    </Button>
                                    <Button size="icon" variant="ghost" onClick={handleCancelEdit}>
                                    <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                ) : (
                                <Button variant="outline" size="sm" onClick={() => handleEditClick(student)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    {student.grade === null ? 'Lançar' : 'Editar'}
                                </Button>
                                )}
                            </TableCell>
                        )}
                        </TableRow>
                     )
                    }) : (
                        <TableRow>
                            <TableCell colSpan={isReadOnly ? 3 : 4} className="text-center py-12 text-muted-foreground">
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
                <p>Selecione um distrito e uma turma para ver a lista de alunos.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
