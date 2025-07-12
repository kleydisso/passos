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
const districtData = {
    'geral': { name: 'Visão Geral da Plataforma' },
    'dist1': { name: 'Escola Modelo de Inovação', classes: [{ id: 'classA', name: 'Turma 3º A' }, { id: 'classB', name: 'Turma 3º B' }] },
    'dist2': { name: 'Colégio Futuro Brilhante', classes: [{ id: 'classC', name: 'Turma 1º A' }] },
};

const performanceData: Record<string, any> = {
    'geral': [
        { name: 'Desempenho Baixo', value: 30, fill: 'hsl(var(--destructive))' },
        { name: 'Recuperação', value: 85, fill: 'hsl(var(--chart-4))' },
        { name: 'Regular', value: 250, fill: 'hsl(var(--chart-2))' },
        { name: 'Bom', value: 150, fill: 'hsl(var(--primary))' },
    ],
    'dist1': [
        { name: 'Desempenho Baixo', value: 10, fill: 'hsl(var(--destructive))' },
        { name: 'Recuperação', value: 25, fill: 'hsl(var(--chart-4))' },
        { name: 'Regular', value: 100, fill: 'hsl(var(--chart-2))' },
        { name: 'Bom', value: 60, fill: 'hsl(var(--primary))' },
    ],
    'classA': [
        { name: 'Desempenho Baixo', value: 4, fill: 'hsl(var(--destructive))' },
        { name: 'Recuperação', value: 8, fill: 'hsl(var(--chart-4))' },
        { name: 'Regular', value: 15, fill: 'hsl(var(--chart-2))' },
        { name: 'Bom', value: 8, fill: 'hsl(var(--primary))' },
    ],
    'dist2': [
         { name: 'Desempenho Baixo', value: 5, fill: 'hsl(var(--destructive))' },
        { name: 'Recuperação', value: 15, fill: 'hsl(var(--chart-4))' },
        { name: 'Regular', value: 50, fill: 'hsl(var(--chart-2))' },
        { name: 'Bom', value: 30, fill: 'hsl(var(--primary))' },
    ],
};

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
  const currentData = performanceData[currentKey] || performanceData['geral'];
  const currentTitle = selectedClass !== 'all-classes' ? districtData[selectedDistrict as keyof typeof districtData].classes.find(c => c.id === selectedClass)?.name : districtData[selectedDistrict as keyof typeof districtData].name;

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
                        {selectedDistrict !== 'geral' && districtData[selectedDistrict as keyof typeof districtData].classes.map((cls: any) => (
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
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
