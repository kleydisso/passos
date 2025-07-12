import { StudentTable } from '@/components/teacher/student-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BarChart, MessageSquare } from 'lucide-react';
import { ChatInterface } from '@/components/shared/chat-interface';

export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Professor</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-sm">
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-6 w-6 text-primary" />
                    Desempenho dos Alunos
                </CardTitle>
                <CardDescription>
                    Visualize o desempenho dos alunos e use a IA para obter sugestões de intervenção.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <StudentTable />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
             <ChatInterface />
        </div>
      </div>
    </div>
  );
}
