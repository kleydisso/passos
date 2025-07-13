
import { UserManagementClient } from '@/components/admin/user-management-client';
import { ArrowLeft, Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getUsers } from '@/services/users';
import { getDistricts } from '@/services/districts';
import { getClasses } from '@/services/classes';

export default async function SecretaryUsersPage() {
  const [usersData, districtsData, classesData] = await Promise.all([
      getUsers(),
      getDistricts(),
      getClasses()
  ]);

  const availableRoles = ['Professor', 'Aluno'];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/secretary">
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
         <Users className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Usuários</h1>
            <p className="text-muted-foreground">Adicione, edite e gerencie os professores e alunos da plataforma.</p>
        </div>
      </div>
      <UserManagementClient 
        initialUsers={usersData} 
        availableDistricts={districtsData} 
        availableClasses={classesData}
        userRole='Secretário'
        availableRoles={availableRoles}
      />
    </div>
  );
}
