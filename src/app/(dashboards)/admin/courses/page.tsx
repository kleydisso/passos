import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function AdminCoursesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciar Cursos</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Cursos
          </CardTitle>
          <CardDescription>Página de gerenciamento de cursos em construção.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Em breve, você poderá adicionar, editar e remover cursos aqui.</p>
        </CardContent>
      </Card>
    </div>
  );
}