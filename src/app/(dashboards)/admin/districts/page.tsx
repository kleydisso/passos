import { DistrictManagementClient } from '@/components/admin/district-management-client';
import { ArrowLeft, Building } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Dados de simulação para os distritos
const districtsData = [
    {
        id: 'dist1',
        name: 'Escola Modelo de Inovação',
        teamCode: 'EMI-2024',
        secretaries: 2,
        directors: 1,
        coordinators: 4,
        teachers: 25,
        students: 350
    },
    {
        id: 'dist2',
        name: 'Colégio Futuro Brilhante',
        teamCode: 'CFB-ALPHA',
        secretaries: 1,
        directors: 1,
        coordinators: 3,
        teachers: 18,
        students: 280
    },
    {
        id: 'dist3',
        name: 'Centro Educacional Aprender Mais',
        teamCode: 'CEAM-XYZ',
        secretaries: 1,
        directors: 1,
        coordinators: 2,
        teachers: 15,
        students: 210
    }
];

export default function AdminDistrictsPage() {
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
