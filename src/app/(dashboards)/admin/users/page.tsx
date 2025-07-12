import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciar Usuários</h1>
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