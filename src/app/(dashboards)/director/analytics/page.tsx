
// src/app/(dashboards)/director/analytics/page.tsx
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BarChart as BarChartIcon, ArrowLeft, Users, School, PieChart as PieChartIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { District, Class, User } from '@/types';
import { getDistricts as fetchDistricts, getDistrictById } from '@/services/districts';
import { getClassesByDistrict } from '@/services/classes';
import { getPerformanceData } from '@/services/grades';
import { getUserById } from '@/services/users';

const chartConfig: ChartConfig = {
  value: { label: "Alunos" },
  'Desempenho Baixo': { label: 'Desempenho Baixo', color: 'hsl(var(--destructive))' },
  'Recuperação': { label: 'Recuperação', color: 'hsl(var(--chart-4))' },
  'Regular': { label: 'Regular', color: 'hsl(var(--chart-2))' },
  'Bom': { label: 'Bom', color: 'hsl(var(--primary))' },
}

const CustomLegend = () => {
    return (
      <p className="text-xs text-muted-foreground text-center">Passe o mouse sobre o gráfico para detalhes</p>
    );
};


export default function DirectorAnalyticsPage() {
  const [user, setUser] = React.useState<User | null>(null);
  const [district, setDistrict] = React.useState<District | null>(null);
  const [classes, setClasses] = React.useState<Class[]>([]);
  const [performanceData, setPerformanceData] = React.useState<any[]>([]);
  
  const [selectedClass, setSelectedClass] = React.useState('all-classes');

  const [isLoading, setIsLoading] = React.useState(true);
  const [isChartLoading, setIsChartLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchInitialData() {
      setIsLoading(true);
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const userData = await getUserById(storedUserId);
        setUser(userData);
        if (userData && userData.district.length > 0) {
          const directorDistrictId = userData.district[0];
          const [fetchedDistrict, fetchedClasses, fetchedData] = await Promise.all([
            getDistrictById(directorDistrictId),
            getClassesByDistrict(directorDistrictId),
            getPerformanceData(directorDistrictId)
          ]);
          setDistrict(fetchedDistrict);
          setClasses(fetchedClasses);
          setPerformanceData(fetchedData);
        }
      }
      setIsLoading(false);
    }
    fetchInitialData();
  }, []);

  const handleClassChange = async (classId: string) => {
    if (!district) return;
    setSelectedClass(classId);
    setIsChartLoading(true);
    const key = classId === 'all-classes' ? district.id : classId;
    const data = await getPerformanceData(key);
    setPerformanceData(data);
    setIsChartLoading(false);
  };
  
  const currentTitle = selectedClass !== 'all-classes' 
    ? classes.find(c => c.id === selectedClass)?.name || 'Turma'
    : district?.name || 'Distrito';

  const hasData = performanceData.length > 0 && performanceData.some(p => p.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link href="/director">
                <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            </Link>
            <BarChartIcon className="h-8 w-8 text-primary" />
            <div>
                 <h1 className="font-headline text-3xl font-bold tracking-tight">Análise de Desempenho do Distrito</h1>
                 <p className="text-muted-foreground">Visão detalhada do desempenho acadêmico de <span className="font-semibold text-foreground">{district?.name || 'seu distrito'}</span>.</p>
            </div>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Filtro por Turma</CardTitle>
            <CardDescription>Selecione uma turma para analisar os dados específicos ou veja os dados consolidados do distrito.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin"/> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 p-2 border rounded-md bg-muted text-muted-foreground">
                    <Users className="h-4 w-4 "/> {district?.name || "Distrito não encontrado"}
                </div>
                <Select value={selectedClass} onValueChange={handleClassChange}>
                    <SelectTrigger>
                        <div className='flex items-center gap-2'><School className="h-4 w-4 text-muted-foreground"/> <SelectValue placeholder="Selecione uma turma" /></div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all-classes">Todas as turmas do distrito</SelectItem>
                        {classes.map((cls: any) => (
                           <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            )}
        </CardContent>
      </Card>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChartIcon className="h-5 w-5" />
                    Desempenho Geral - {currentTitle}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {isChartLoading ? <div className="flex h-[250px] w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div> : hasData ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <BarChart accessibilityLayer data={performanceData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                                tickFormatter={(value) => value.slice(0, 15)}
                            />
                            <YAxis />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="value" radius={4}>
                                {performanceData.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <div className="flex h-[250px] w-full items-center justify-center text-muted-foreground">
                        Nenhum dado disponível para esta seleção.
                    </div>
                )}
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                     <PieChartIcon className="h-5 w-5" />
                     Distribuição de Notas - {currentTitle}
                </CardTitle>
            </CardHeader>
            <CardContent>
                 {isChartLoading ? <div className="flex h-[250px] w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div> : hasData ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <PieChart>
                            <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                            <Legend content={<CustomLegend />}/>
                            <Pie
                                data={performanceData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                labelLine={false}
                                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                            >
                                {performanceData.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} className="stroke-background hover:opacity-80" />
                                ))}
                            </Pie>
                        </PieChart>
                    </ChartContainer>
                 ) : (
                    <div className="flex h-[250px] w-full items-center justify-center text-muted-foreground">
                        Nenhum dado disponível para esta seleção.
                    </div>
                 )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
