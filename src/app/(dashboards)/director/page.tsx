
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BarChart, School2, PenSquare, UserCog } from 'lucide-react';
import Link from 'next/link';

const directorCards = [
    {
        title: "Gerenciar Professores",
        description: "Adicionar, remover e editar dados dos professores.",
        icon: UserCog,
        link: "/admin/users",
        action: "Ver Professores"
    },
    {
        title: "Gerenciar Turmas",
        description: "Criar e organizar as turmas do seu distrito.",
        icon: School2,
        link: "/admin/classes",
        action: "Ver Turmas"
    },
    {
        title: "Lançamento de Notas",
        description: "Lançar e editar as notas dos alunos.",
        icon: PenSquare,
        link: "/grades",
        action: "Lançar Notas"
    },
    {
        title: "Desempenho Geral",
        description: "Acompanhe o desempenho geral do seu distrito.",
        icon: BarChart,
        link: "/admin/analytics",
        action: "Ver Desempenho"
    },
];

export default function DirectorDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Diretor</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {directorCards.map((card, index) => (
            <Card key={index} className="shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <card.icon className="h-8 w-8 text-primary" />
                        <span className="text-xl">{card.title}</span>
                    </CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex items-end">
                     <Link href={card.link} className="w-full">
                        <Button variant="outline" className="w-full">
                            {card.action}
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
