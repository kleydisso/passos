
'use client'

import React, { useState } from 'react';
import { StudentTable } from '@/components/teacher/student-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BarChart, MessageSquare, School } from 'lucide-react';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Dados de simulação para as turmas do professor
const teacherClasses: { id: string, name: string }[] = [];

export default function TeacherDashboard() {
  const [selectedClass, setSelectedClass] = useState(teacherClasses[0]?.id || '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Professor</h1>
        <div className="w-full max-w-xs">
            <Select value={selectedClass} onValueChange={setSelectedClass} disabled={teacherClasses.length === 0}>
                <SelectTrigger>
                    <div className="flex items-center gap-2">
                        <School className="h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Selecione uma turma" />
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {teacherClasses.map(cls => (
                         <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>


      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-sm">
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-6 w-6 text-primary" />
                    Desempenho dos Alunos
                </CardTitle>
                <CardDescription>
                    Visualize o desempenho dos alunos da turma selecionada e use a IA para obter sugestões.
                </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedClass ? (
                    <StudentTable />
                  ) : (
                    <div className="text-center text-muted-foreground p-8">
                      Selecione uma turma para ver os alunos.
                    </div>
                  )}
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
             <Card className="h-full flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-6 w-6 text-primary" />
                        Chat da Turma
                    </CardTitle>
                    <CardDescription>Comunicação com a turma selecionada.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                    {selectedClass ? (
                       <ChatInterface />
                    ) : (
                       <div className="text-center text-muted-foreground p-8 h-full flex items-center justify-center">
                         Selecione uma turma para ver o chat.
                       </div>
                    )}
                </CardContent>
             </Card>
        </div>
      </div>
    </div>
  );
}
