// src/app/(dashboards)/settings/page.tsx
import { ArrowLeft, Settings } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProfileSettingsClient } from '@/components/profile/profile-settings-client';
import { getDashboardLink } from '@/lib/utils';


export default async function SettingsPage() {
  // Simulação do cargo do usuário logado.
  const currentUserRole = 'admin'; 
  const backLink = getDashboardLink(currentUserRole);
  const currentUserId = 'super-admin-id'; // Simulação do ID do usuário logado
  const currentUserName = 'Super Administrador'; // Simulação do nome do usuário logado

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={backLink} passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <Settings className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Configurações do Perfil</h1>
          <p className="text-muted-foreground">Gerencie suas informações pessoais e de segurança.</p>
        </div>
      </div>
      <ProfileSettingsClient userId={currentUserId} initialName={currentUserName} />
    </div>
  );
}
