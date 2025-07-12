import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BarChart } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Análises da Plataforma</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-6 w-6 text-primary" />
            Visão Geral
          </CardTitle>
          <CardDescription>Página de análises em construção.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Em breve, você poderá ver gráficos e métricas de engajamento aqui.</p>
        </CardContent>
      </Card>
    </div>
  );
}