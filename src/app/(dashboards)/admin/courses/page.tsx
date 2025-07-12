import { CourseManagementClient } from '@/components/admin/course-management-client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';

// Dados de simulação para os cursos
const coursesData = [
  {
    id: 'course-1',
    title: 'Matemática Essencial',
    description: 'Do básico ao avançado, cobrindo álgebra, geometria e cálculo.',
    category: 'Ciências Exatas',
    teacher: 'Prof. Alan Turing',
    students: 120,
    status: 'active'
  },
  {
    id: 'course-2',
    title: 'História do Mundo Moderno',
    description: 'Uma jornada pelas grandes revoluções e eventos globais.',
    category: 'Ciências Humanas',
    teacher: 'Prof.ª Ada Lovelace',
    students: 85,
    status: 'active'
  },
  {
    id: 'course-3',
    title: 'Introdução à Programação com Python',
    description: 'Aprenda lógica de programação e crie seus primeiros projetos.',
    category: 'Tecnologia',
    teacher: 'Prof. Guido van Rossum',
    students: 250,
    status: 'active'
  },
    {
    id: 'course-4',
    title: 'Redação para o ENEM',
    description: 'Técnicas e estruturas para uma nota 1000.',
    category: 'Linguagens',
    teacher: 'Prof. Machado de Assis',
    students: 0,
    status: 'draft'
  },
];

const categoriesData = ['Ciências Exatas', 'Ciências Humanas', 'Linguagens', 'Tecnologia', 'Artes'];


export default function AdminCoursesPage() {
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
