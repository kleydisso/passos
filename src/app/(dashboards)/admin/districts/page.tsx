import { DistrictManagementClient } from '@/components/admin/district-management-client';
import { ArrowLeft, Building } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getDistricts } from '@/services/districts';

export default async function AdminDistrictsPage() {
  const districtsData = await getDistricts();

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Link href="/admin" passHref>
            <Button variant="outline" size="icon" aria-label="Voltar para o painel">
                <ArrowLeft className="h-4 w-4" />
            </Button>
        </Link>
        <Building className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Distritos</h1>
            <p className="text-muted-foreground">Crie, visualize e gerencie as escolas da plataforma.</p>
        </div>
      </div>
      <DistrictManagementClient initialDistricts={districtsData} />
    </div>
  );
}
