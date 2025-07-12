'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, BarChartBig, PlusCircle, MessageSquare, FileText, Building, School2, PenSquare } from 'lucide-react';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const adminCards = [
    {
        title: "Gerenciar Usuários",
        description: "Adicionar, remover e editar usuários e cargos.",
        icon: Users,
        link: "/admin/users",
        action: "Ver Usuários"
    },
     {
        title: "Gerenciar Distritos",
        description: "Criar e configurar as escolas da plataforma.",
        icon: Building,
        link: "/admin/districts",
        action: "Ver Distritos"
    },
     {
        title: "Gerenciar Turmas",
        description: "Criar e organizar as turmas de cada distrito.",
        icon: School2,
        link: "/admin/classes",
        action: "Ver Turmas"
    },
    {
        title: "Gerenciar Cursos",
        description: "Criar, atualizar e organizar os cursos.",
        icon: BookOpen,
        link: "/admin/courses",
        action: "Ver Cursos"
    },
    {
        title: "Avaliações",
        description: "Criar e gerenciar as provas das turmas.",
        icon: FileText,
        link: "/admin/exams",
        action: "Gerenciar Avaliações"
    },
     {
        title: "Lançar Notas",
        description: "Visualizar e editar as notas dos alunos.",
        icon: PenSquare,
        link: "/teacher/grades",
        action: "Gerenciar Notas"
    }
];

const districtData = {
    dist1: { name: 'Escola Modelo de Inovação', classes: [{id: '3a', name: 'Turma 3º A'}, {id: '3b', name: 'Turma 3º B'}] },
    dist2: { name: 'Colégio Futuro Brilhante', classes: [{id: '1a', name: 'Turma 1º A'}] },
    dist3: { name: 'Centro Educacional Aprender Mais', classes: [{id: '2a', name: 'Turma 2º A'}, {id: '2b', name: 'Turma 2º B'}] },
};

export default function AdminDashboard() {
  const [selectedDistrict, setSelectedDistrict] = React.useState('dist1');
  const [selectedClass, setSelectedClass] = React.useState('');

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass(''); // Reseta a turma ao trocar de distrito
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Super-Administrador</h1>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Criar Novo Recurso
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
              Chats dos Distritos
            </div>
            <div className="flex items-center gap-2">
                <div className="w-full max-w-xs">
                    <Select value={selectedDistrict} onValueChange={handleDistrictChange}>
                        <SelectTrigger>
                        <SelectValue placeholder="Selecione um distrito" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(districtData).map(([id, data]) => (
                                <SelectItem key={id} value={id}>{data.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full max-w-xs">
                    <Select value={selectedClass} onValueChange={setSelectedClass} disabled={!selectedDistrict}>
                        <SelectTrigger>
                        <SelectValue placeholder="Selecione uma turma" />
                        </SelectTrigger>
                        <SelectContent>
                             {selectedDistrict && districtData[selectedDistrict as keyof typeof districtData].classes.map(cls => (
                                <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                             ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
          </CardTitle>
          <CardDescription>Selecione um distrito e uma turma para visualizar a comunicação em tempo real.</CardDescription>
        </CardHeader>
        <CardContent>
            <ChatInterface />
        </CardContent>
      </Card>
    </div>
  );
}
