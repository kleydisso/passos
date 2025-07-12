import { StudentTable } from "@/components/teacher/student-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function TeacherStudentsPage() {
  return (
    <div className="space-y-6">
       <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciar Alunos</h1>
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
  );
}