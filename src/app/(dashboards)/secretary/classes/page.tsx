import { ClassManagementClient } from '@/components/admin/class-management-client';
import { ArrowLeft, School2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getClasses } from '@/services/classes';
import { getDistricts } from '@/services/districts';
import { getTeachers } from '@/services/users';

export default async function SecretaryClassesPage() {
  const [classesData, districtsData, teachersData] = await Promise.all([
    getClasses(),
    getDistricts(),
    getTeachers(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/secretary" passHref>
          <Button variant="outline" size="icon" aria-label="Voltar para o painel">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <School2 className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gerenciamento de Turmas</h1>
          <p className="text-muted-foreground">Crie e edite as turmas de cada distrito.</p>
        </div>
      </div>
      <ClassManagementClient
        initialClasses={classesData}
        districts={districtsData}
        teachers={teachersData}
        userRole="Secretário"
      />
    </div>
  );
}
