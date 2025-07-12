import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function StudentCoursesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Meus Cursos</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Lista de Cursos
          </CardTitle>
          <CardDescription>Página de cursos em construção.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Em breve, você poderá ver todos os seus cursos e materiais aqui.</p>
        </CardContent>
      </Card>
    </div>
  );
}