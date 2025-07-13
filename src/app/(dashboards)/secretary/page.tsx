
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, MessageSquare, School2, Eye, Loader2, BarChart } from 'lucide-react';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { District, Class } from '@/types';
import { getDistricts as fetchDistricts } from '@/services/districts';
import { getClassesByDistrict } from '@/services/classes';


const secretaryCards = [
    {
        title: "Gerenciar Usuários",
        description: "Adicionar, remover e editar professores e alunos.",
        icon: Users,
        link: "/secretary/users",
        action: "Ver Usuários"
    },
    {
        title: "Gerenciar Turmas",
        description: "Criar e organizar as turmas de cada distrito.",
        icon: School2,
        link: "/secretary/classes",
        action: "Ver Turmas"
    },
    {
        title: "Visualização de Notas",
        description: "Consultar as notas lançadas para os alunos.",
        icon: Eye,
        link: "/grades",
        action: "Consultar Notas"
    },
    {
        title: "Desempenho das Turmas",
        description: "Acompanhe o desempenho das turmas do seu distrito.",
        icon: BarChart,
        link: "/secretary/analytics",
        action: "Ver Desempenho"
    },
];

export default function SecretaryDashboard() {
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
        <h1 className="font-headline text-3xl font-bold tracking-tight">Painel do Secretário</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {secretaryCards.map((card, index) => (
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
