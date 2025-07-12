// src/app/(dashboards)/admin/analytics/page.tsx
'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { BarChart as BarChartIcon, ArrowLeft, Users, School, PieChart as PieChartIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

// --- DADOS DE SIMULAÇÃO ---
const districtData: Record<string, { name: string, classes?: {id: string, name: string}[] }> = {};

const performanceData: Record<string, any> = {};

const chartConfig: ChartConfig = {
  value: {
    label: "Alunos",
  },
  'Desempenho Baixo': {
    label: 'Desempenho Baixo',
    color: 'hsl(var(--destructive))',
  },
  'Recuperação': {
    label: 'Recuperação',
    color: 'hsl(var(--chart-4))',
  },
  'Regular': {
    label: 'Regular',
    color: 'hsl(var(--chart-2))',
  },
  'Bom': {
    label: 'Bom',
    color: 'hsl(var(--primary))',
  },
}

const CustomLegend = () => {
    return (
      <p className="text-xs text-muted-foreground text-center">Passe o mouse sobre o gráfico para detalhes</p>
    );
};


export default function AnalyticsPage() {
  const [selectedDistrict, setSelectedDistrict] = React.useState('geral');
  const [selectedClass, setSelectedClass] = React.useState('all-classes');

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrict(districtId);
    setSelectedClass('all-classes');
  }

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId === 'all-classes' ? 'all-classes' : classId);
  };
  
  const currentKey = selectedClass === 'all-classes' ? selectedDistrict : selectedClass;
  const currentData = performanceData[currentKey] || [];
  const currentTitle = selectedClass !== 'all-classes' 
    ? districtData[selectedDistrict as keyof typeof districtData]?.classes?.find(c => c.id === selectedClass)?.name || 'Turma'
    : districtData[selectedDistrict as keyof typeof districtData]?.name || 'Visão Geral';

  const hasData = currentData.length > 0;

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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select value={selectedDistrict} onValueChange={handleDistrictChange}>
                    <SelectTrigger>
                        <div className='flex items-center gap-2'><Users className="h-4 w-4 text-muted-foreground"/> <SelectValue placeholder="Selecione um distrito" /></div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="geral">Visão Geral da Plataforma</SelectItem>
                        {Object.entries(districtData).map(([id, data]) => (
                            <SelectItem key={id} value={id}>{(data as any).name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={selectedClass} onValueChange={handleClassChange} disabled={selectedDistrict === 'geral'}>
                    <SelectTrigger>
                        <div className='flex items-center gap-2'><School className="h-4 w-4 text-muted-foreground"/> <SelectValue placeholder="Selecione uma turma" /></div>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all-classes">Todas as turmas</SelectItem>
                        {selectedDistrict !== 'geral' && districtData[selectedDistrict as keyof typeof districtData]?.classes?.map((cls: any) => (
                           <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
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
                {hasData ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <BarChart accessibilityLayer data={currentData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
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
                                {currentData.map((entry: any, index: number) => (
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
                 {hasData ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <PieChart>
                            <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                            <Legend content={<CustomLegend />}/>
                            <Pie
                                data={currentData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                labelLine={false}
                                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                            >
                                {currentData.map((entry: any, index: number) => (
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
