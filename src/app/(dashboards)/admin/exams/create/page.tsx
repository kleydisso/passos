import { CreateExamForm } from '@/components/admin/create-exam-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, FileText } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getClasses } from '@/services/classes';

export default async function CreateExamPage() {
  const availableClasses = await getClasses();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/exams" passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para avaliações">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <FileText className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Criar Nova Avaliação</h1>
            <p className="text-muted-foreground">Preencha os detalhes abaixo para criar uma nova prova.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Configuração da Avaliação</CardTitle>
            <CardDescription>Defina o título, duração, período de disponibilidade e adicione as questões.</CardDescription>
        </CardHeader>
        <CardContent>
            <CreateExamForm availableClasses={availableClasses} />
        </CardContent>
      </Card>
    </div>
  );
}
