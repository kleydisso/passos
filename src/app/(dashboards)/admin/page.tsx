import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, BarChartBig, PlusCircle, MessageSquare, FileText } from 'lucide-react';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const adminCards = [
    {
        title: "Gerenciar Usuários",
        description: "Adicionar, remover e editar alunos e professores.",
        icon: Users,
        link: "/admin/users",
        action: "Ver Usuários"
    },
    {
        title: "Gerenciar Cursos",
        description: "Criar, atualizar e organizar os cursos da plataforma.",
        icon: BookOpen,
        link: "/admin/courses",
        action: "Ver Cursos"
    },
    {
        title: "Análises da Plataforma",
        description: "Visualizar o engajamento dos usuários e o desempenho geral.",
        icon: BarChartBig,
        link: "/admin/analytics",
        action: "Ver Análises"
    },
    {
        title: "Avaliações",
        description: "Criar, visualizar e gerenciar as provas e testes das turmas.",
        icon: FileText,
        link: "/admin/exams",
        action: "Gerenciar Avaliações"
    }
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Administrador</h1>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Criar Novo Recurso
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {adminCards.map((card, index) => (
            <Card key={index} className="shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <card.icon className="h-8 w-8 text-primary" />
                        <span className="text-xl">{card.title}</span>
                    </CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex items-end">
                    <Link href={card.link} passHref className="w-full">
                        <Button variant="outline" className="w-full">
                            {card.action}
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        ))}
      </div>
      
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              Chats das Turmas
            </div>
            <div className="w-full max-w-xs">
              <Select defaultValue="turma-a">
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma turma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="turma-a">Turma A - 3º Ano</SelectItem>
                  <SelectItem value="turma-b">Turma B - 2º Ano</SelectItem>
                  <SelectItem value="turma-c">Turma C - 1º Ano</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardTitle>
          <CardDescription>Selecione uma turma para visualizar a comunicação em tempo real.</CardDescription>
        </CardHeader>
        <CardContent>
            <ChatInterface />
        </CardContent>
      </Card>
    </div>
  );
}
