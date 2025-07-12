import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, ArrowLeft } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciar Usuários</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Usuários
          </CardTitle>
          <CardDescription>Página de gerenciamento de usuários em construção.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Em breve, você poderá adicionar, editar e remover usuários aqui.</p>
        </CardContent>
      </Card>
    </div>
  );
}
