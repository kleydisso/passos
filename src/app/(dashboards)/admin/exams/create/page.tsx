import { CreateExamForm } from '@/components/admin/create-exam-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function CreateExamPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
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
            <CreateExamForm />
        </CardContent>
      </Card>
    </div>
  );
}
