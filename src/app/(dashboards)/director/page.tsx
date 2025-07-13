
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCog, BarChart, Eye, MessageSquare, Loader2, FileText } from 'lucide-react';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { User, District, Class } from '@/types';
import { getUserById } from '@/services/users';
import { getClassesByDistrict } from '@/services/classes';
import { getDistrictById } from '@/services/districts';


const directorCards = [
    {
        title: "Gerenciar Professores e Alunos",
        description: "Adicionar, editar e remover professores e alunos do seu distrito.",
        icon: UserCog,
        link: "/admin/users", // A página de usuários já lida com as permissões
        action: "Gerenciar Usuários"
    },
    {
        title: "Análise de Desempenho",
        description: "Acompanhe o desempenho geral e por turma do seu distrito.",
        icon: BarChart,
        link: "/director/analytics",
        action: "Ver Análises"
    },
    {
        title: "Visualização de Notas",
        description: "Consulte as notas lançadas para os alunos do seu distrito.",
        icon: Eye,
        link: "/grades",
        action: "Consultar Notas"
    },
     {
        title: "Avaliações Lançadas",
        description: "Visualize as avaliações e os resultados das turmas.",
        icon: FileText,
        link: "/director/exams",
        action: "Ver Avaliações"
    },
];

export default function DirectorDashboard() {
  const [user, setUser] = React.useState<User | null>(null);
  const [district, setDistrict] = React.useState<District | null>(null);
  const [classes, setClasses] = React.useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadInitialData() {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            try {
                const userData = await getUserById(storedUserId);
                setUser(userData);
                if (userData && userData.district.length > 0) {
                    const directorDistrictId = userData.district[0];
                    const [districtData, classesData] = await Promise.all([
                        getDistrictById(directorDistrictId),
                        getClassesByDistrict(directorDistrictId),
                    ]);
                    setDistrict(districtData);
                    setClasses(classesData);
                }
            } catch (error) {
                console.error("Failed to fetch director data", error);
            }
        }
        setIsLoading(false);
    }
    loadInitialData();
  }, []);
  
  const chatId = district && selectedClass ? `${district.id}_${selectedClass}` : null;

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

       <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              Chats do Distrito
            </div>
            <div className="flex items-center gap-2">
                 {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                    <>
                        <div className="flex items-center gap-2 p-2 border rounded-md bg-muted text-muted-foreground text-sm h-10">
                            {district?.name || "Distrito não encontrado"}
                        </div>
                        <div className="w-full max-w-xs">
                            <Select value={selectedClass} onValueChange={setSelectedClass} disabled={classes.length === 0}>
                                <SelectTrigger>
                                    <SelectValue placeholder={classes.length > 0 ? "Selecione uma turma" : "Nenhuma turma encontrada"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {classes.map((cls:any) => (
                                        <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </>
                 )}
            </div>
          </CardTitle>
          <CardDescription>Selecione uma turma para visualizar a comunicação em tempo real.</CardDescription>
        </CardHeader>
        <CardContent>
            {chatId ? (
                <ChatInterface chatId={chatId} />
            ) : (
                <div className="flex h-full min-h-[400px] items-center justify-center text-muted-foreground">
                    <p>Selecione uma turma para carregar o chat.</p>
                </div>
            )}
        </CardContent>
      </Card>

    </div>
  );
}
