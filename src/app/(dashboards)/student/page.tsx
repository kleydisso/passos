import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Book, CheckCircle, PencilRuler, Trophy } from 'lucide-react';

const courses: any[] = [];
const assignments: any[] = [];

export default function StudentDashboard() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Aluno</h1>

            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Book className="h-6 w-6 text-primary"/>
                        Meus Cursos
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {courses.length > 0 ? courses.map((course, index) => (
                        <div key={index}>
                            <div className="flex justify-between items-center mb-1">
                                <p className="font-medium">{course.title}</p>
                                <p className="text-sm text-muted-foreground">Nota: <span className="font-bold text-primary">{course.grade}</span></p>
                            </div>
                            <Progress value={course.progress} className="h-2" />
                        </div>
                    )) : (
                        <p className="text-muted-foreground text-center">Nenhum curso matriculado.</p>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PencilRuler className="h-6 w-6 text-primary"/>
                            Próximas Tarefas
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {assignments.length > 0 ? (
                             <ul className="space-y-2">
                                {assignments.map((assignment, index) => (
                                    <li key={index} className="flex justify-between items-center">
                                        <span>{assignment.title}</span>
                                        <span className="text-sm font-medium text-amber-600">{assignment.due}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-muted-foreground text-center">Nenhuma tarefa pendente.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Trophy className="h-6 w-6 text-primary"/>
                            Conquistas Recentes
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center text-center text-muted-foreground">
                        <p>Nenhuma conquista ainda. Continue aprendendo!</p>
                    </CardContent>
                </Card>
            </div>
        </div>
        
        <div className="lg:col-span-1">
            <ChatInterface />
        </div>
    </div>
  );
}
