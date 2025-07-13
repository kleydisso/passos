// src/app/(dashboards)/social-director/students/page.tsx
import { ArrowLeft, Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getDistricts } from '@/services/districts';
import { getClasses } from '@/services/classes';
import { getExams } from '@/services/exams';
import { StudentPerformanceClient } from '@/components/social-director/student-performance-client';

export default async function SocialDirectorStudentsPage() {
  const [districtsData, classesData, examsData] = await Promise.all([
    getDistricts(),
    getClasses(),
    getExams(),
  ]);

  const classesByDistrict: Record<string, any[]> = {};
  classesData.forEach(cls => {
      if (!classesByDistrict[cls.districtId]) {
          classesByDistrict[cls.districtId] = [];
      }
      classesByDistrict[cls.districtId].push(cls);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/social-director">
          <Button variant="outline" size="icon" aria-label="Voltar para o painel">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <Users className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Desempenho dos Alunos</h1>
          <p className="text-muted-foreground">Analise o desempenho individual dos alunos por turma e distrito.</p>
        </div>
      </div>
      <StudentPerformanceClient
        districts={districtsData}
        classesByDistrict={classesByDistrict}
        exams={examsData}
      />
    </div>
  );
}
