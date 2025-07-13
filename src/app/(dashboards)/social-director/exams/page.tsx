
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, PlusCircle } from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
import { ExamsClient } from '@/components/social-director/exams-client';
import { getExams } from '@/services/exams';

export default async function ExamsPage() {
  const allExams = await getExams();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link href="/social-director">
                <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            </Link>
            <FileText className="h-8 w-8 text-primary" />
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Exames</h1>
                <p className="text-muted-foreground">Crie, visualize e gerencie os exames avançados da plataforma.</p>
            </div>
        </div>
        <Button asChild>
            <Link href="/social-director/exams/create">
                <PlusCircle className="mr-2 h-4 w-4" />
                Criar Novo Exame
            </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <ExamsClient initialExams={allExams} />
        </CardContent>
      </Card>
    </div>
  );
}
