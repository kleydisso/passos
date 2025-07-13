import { CourseManagementClient } from '@/components/admin/course-management-client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { getCourses, getCategories } from '@/services/courses';

export default async function AdminCoursesPage() {
  const [coursesData, categoriesData] = await Promise.all([
    getCourses(),
    getCategories()
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
         <BookOpen className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Cursos</h1>
            <p className="text-muted-foreground">Crie, edite e organize os cursos e categorias da plataforma.</p>
        </div>
      </div>
      <CourseManagementClient initialCourses={coursesData} initialCategories={categoriesData} />
    </div>
  );
}
