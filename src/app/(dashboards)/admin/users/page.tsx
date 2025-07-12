import { UserManagementClient } from '@/components/admin/user-management-client';
import { ArrowLeft, Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Dados de simulação para os usuários
const usersData = [
  {
    id: 'user-1',
    name: 'Carlos Almeida',
    username: 'carlos.almeida',
    email: 'carlos.almeida@email.com',
    role: 'Secretário',
    district: ['Escola Modelo de Inovação'],
    status: 'active',
  },
  {
    id: 'user-2',
    name: 'Beatriz Costa',
    username: 'beatriz.costa',
    email: 'beatriz.costa@email.com',
    role: 'Diretor',
    district: ['Escola Modelo de Inovação'],
    status: 'active',
  },
  {
    id: 'user-3',
    name: 'Alan Turing',
    username: 'alan.turing',
    email: 'alan.turing@email.com',
    role: 'Professor',
    district: ['Escola Modelo de Inovação'],
    status: 'active',
  },
  {
    id: 'user-4',
    name: 'Ada Lovelace',
    username: 'ada.lovelace',
    email: 'ada.lovelace@email.com',
    role: 'Professor',
    district: ['Colégio Futuro Brilhante'],
    status: 'active',
  },
  {
    id: 'user-5',
    name: 'Mariana Silva',
    username: 'mariana.silva',
    email: 'mariana.silva@email.com',
    role: 'Coordenador',
    district: ['Centro Educacional Aprender Mais'],
    status: 'inactive',
  },
   {
    id: 'user-6',
    name: 'Helena Montenegro',
    username: 'helena.montenegro',
    email: 'helena.montenegro@regional.com',
    role: 'Diretora Social',
    district: ['Escola Modelo de Inovação', 'Colégio Futuro Brilhante'],
    status: 'active',
  },
];


export default function AdminUsersPage() {
  const availableDistricts = [
    'Escola Modelo de Inovação',
    'Colégio Futuro Brilhante',
    'Centro Educacional Aprender Mais',
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
         <Users className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Usuários</h1>
            <p className="text-muted-foreground">Adicione, edite e gerencie os usuários da plataforma.</p>
        </div>
      </div>
      <UserManagementClient initialUsers={usersData} availableDistricts={availableDistricts} />
    </div>
  );
}
