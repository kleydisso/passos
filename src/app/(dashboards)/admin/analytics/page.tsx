// src/app/(dashboards)/admin/analytics/page.tsx
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { BarChart as BarChartIcon, ArrowLeft, Users, School, PieChart as PieChartIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { District, Class } from '@/types';
import { getDistricts, getClassesByDistrict } from '@/services/classes';
import { getPerformanceData } from '@/services/grades';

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


export default function AnalyticsPage() {
  const [districts, setDistricts] = React.useState<District[]>([]);
  const [classes, setClasses] = React.useState<Class[]>([]);
  const [performanceData, setPerformanceData] = React.useState<any[]>([]);
  
  const [selectedDistrict, setSelectedDistrict] = React.useState('geral');
  const [selectedClass, setSelectedClass] = React.useState('all-classes');

  const [isLoading, setIsLoading] = React.useState(true);
  const [isChartLoading, setIsChartLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchData() {
      // TODO: Substituir por chamada real a `getDistricts()`
      const fetchedDistricts: District[] = (await (await fetch('/api/districts')).json()).districts;
      const fetchedData = await getPerformanceData('geral');
      setDistricts(fetchedDistricts);
      setPerformanceData(fetchedData);
      setIsLoading(false);
    }
    // fetchData();
    // Temporariamente desativado para evitar chamadas de API inexistentes
    setIsLoading(false);
  }, []);
  
  const handleDistrictChange = async (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass('all-classes');
    setIsChartLoading(true);
    if (districtId === 'geral') {
        setClasses([]);
        const data = await getPerformanceData('geral');
        setPerformanceData(data);
    } else {
        // TODO: Substituir por chamada real
        const fetchedClasses: Class[] = (await (await fetch(`/api/districts/${districtId}/classes`)).json()).classes;
        setClasses(fetchedClasses);
        const data = await getPerformanceData(districtId);
        setPerformanceData(data);
    }
    setIsChartLoading(false);
  }

  const handleClassChange = async (classId: string) => {
    setSelectedClass(classId);
    setIsChartLoading(true);
    const key = classId === 'all-classes' ? selectedDistrict : classId;
    const data = await getPerformanceData(key);
    setPerformanceData(data);
    setIsChartLoading(false);
  };
  
  const currentTitle = selectedClass !== 'all-classes' 
    ? classes.find(c => c.id === selectedClass)?.name || 'Turma'
    : districts.find(d => d.id === selectedDistrict)?.name || 'Visão Geral';

  const hasData = performanceData.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link href="/admin" passHref>
                <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            </Link>
            <BarChartIcon className="h-8 w-8 text-primary" />
            <div>
                 <h1 className="font-headline text-3xl font-bold tracking-tight">Análise da Plataforma</h1>
                 <p className="text-muted-foreground">Visão detalhada do desempenho acadêmico.</p>
            </div>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Filtros de Desempenho</CardTitle>
            <CardDescription>Selecione um distrito ou turma para analisar os dados específicos. A visão geral mostra todos os dados da plataforma.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin"/> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select value={selectedDistrict} onValueChange={handleDistrictChange}>
                    <SelectTrigger>
                        <div className='flex items-center gap-2'><Users className="h-4 w-4 text-muted-foreground"/> <SelectValue placeholder="Selecione um distrito" /></div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="geral">Visão Geral da Plataforma</SelectItem>
                        {districts.map((data) => (
                            <SelectItem key={data.id} value={data.id}>{data.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={selectedClass} onValueChange={handleClassChange} disabled={selectedDistrict === 'geral'}>
                    <SelectTrigger>
                        <div className='flex items-center gap-2'><School className="h-4 w-4 text-muted-foreground"/> <SelectValue placeholder="Selecione uma turma" /></div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all-classes">Todas as turmas</SelectItem>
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
