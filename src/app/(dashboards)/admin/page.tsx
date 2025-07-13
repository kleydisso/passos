
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, MessageSquare, Building, School2, PenSquare, FileText, Loader2, BarChart, Eye } from 'lucide-react';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { District, Class } from '@/types';
import { getDistricts as fetchDistricts } from '@/services/districts';
import { getClassesByDistrict } from '@/services/classes';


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
        link: "/grades",
        action: "Gerenciar Notas"
    },
    {
        title: "Análise de Desempenho",
        description: "Visualizar estatísticas de desempenho geral.",
        icon: BarChart,
        link: "/admin/analytics",
        action: "Ver Análises"
    }
];

export default function AdminDashboard() {
  const [districts, setDistricts] = React.useState<District[]>([]);
  const [classes, setClasses] = React.useState<Class[]>([]);
  const [selectedDistrict, setSelectedDistrict] = React.useState('');
  const [selectedClass, setSelectedClass] = React.useState('');
  const [isLoadingDistricts, setIsLoadingDistricts] = React.useState(true);
  const [isLoadingClasses, setIsLoadingClasses] = React.useState(false);

  React.useEffect(() => {
    async function loadDistricts() {
      try {
        const data = await fetchDistricts();
        setDistricts(data);
      } catch (error) {
        console.error("Failed to fetch districts", error);
      } finally {
        setIsLoadingDistricts(false);
      }
    }
    loadDistricts();
  }, []);

  const handleDistrictChange = async (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass(''); 
    setIsLoadingClasses(true);
    try {
        const data = await getClassesByDistrict(districtId);
        setClasses(data);
    } catch (error) {
        console.error("Failed to fetch classes", error);
        setClasses([]);
    } finally {
        setIsLoadingClasses(false);
    }
  }

  const chatId = selectedDistrict && selectedClass ? `${selectedDistrict}_${selectedClass}` : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Super-Administrador</h1>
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
                     <Link href={card.link} className="w-full">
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
                    <Select value={selectedDistrict} onValueChange={handleDistrictChange} disabled={isLoadingDistricts}>
                        <SelectTrigger>
                        <SelectValue placeholder={isLoadingDistricts ? "Carregando..." : "Selecione um distrito"} />
                        </SelectTrigger>
                        <SelectContent>
                            {districts.map((data) => (
                                <SelectItem key={data.id} value={data.id}>{data.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full max-w-xs">
                    <Select value={selectedClass} onValueChange={setSelectedClass} disabled={!selectedDistrict || isLoadingClasses}>
                        <SelectTrigger>
                            <div className="flex items-center gap-2">
                                {isLoadingClasses && <Loader2 className="h-4 w-4 animate-spin" />}
                                <SelectValue placeholder={isLoadingClasses ? "Carregando..." : "Selecione uma turma"} />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                             {classes.map((cls:any) => (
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
            {chatId ? (
                <ChatInterface chatId={chatId} />
            ) : (
                <div className="flex h-full min-h-[400px] items-center justify-center text-muted-foreground">
                    <p>Selecione um distrito e uma turma para carregar o chat.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
