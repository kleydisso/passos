'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PlusCircle, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';

type District = {
    id: string;
    name: string;
    teamCode: string;
    secretaries: number;
    directors: number;
    coordinators: number;
    teachers: number;
    students: number;
};

interface DistrictManagementClientProps {
    initialDistricts: District[];
}

const formSchema = z.object({
  schoolName: z.string().min(3, { message: 'O nome da escola é obrigatório (mínimo 3 caracteres).' }),
  teamCode: z.string().min(6, { message: 'O código da equipe é obrigatório (mínimo 6 caracteres).' }).regex(/^[a-zA-Z0-9-]+$/, 'O código deve ser alfanumérico e pode conter hífens.'),
});

export function DistrictManagementClient({ initialDistricts }: DistrictManagementClientProps) {
  const [districts, setDistricts] = React.useState<District[]>(initialDistricts);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      schoolName: '',
      teamCode: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Simula a criação de um novo distrito
    const newDistrict: District = {
        id: `dist${districts.length + 1}`,
        name: values.schoolName,
        teamCode: values.teamCode.toUpperCase(),
        secretaries: 0,
        directors: 0,
        coordinators: 0,
        teachers: 0,
        students: 0
    };

    // Validação de unicidade (simulada)
    if (districts.some(d => d.name === newDistrict.name)) {
        form.setError('schoolName', { message: 'Este nome de escola já existe.' });
        return;
    }
     if (districts.some(d => d.teamCode === newDistrict.teamCode)) {
        form.setError('teamCode', { message: 'Este código de equipe já está em uso.' });
        return;
    }

    setDistricts(prev => [...prev, newDistrict]);
    toast({
      title: 'Distrito Criado!',
      description: `A escola "${values.schoolName}" foi adicionada com sucesso.`,
    });
    form.reset();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Lista de Distritos</CardTitle>
            <CardDescription>Visualize e gerencie todas as escolas cadastradas na plataforma.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome da Escola</TableHead>
                  <TableHead>Código da Equipe</TableHead>
                  <TableHead className="text-center">Alunos</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {districts.map((district) => (
                  <TableRow key={district.id}>
                    <TableCell className="font-medium">{district.name}</TableCell>
                    <TableCell><span className="font-mono text-muted-foreground bg-muted px-2 py-1 rounded-md text-xs">{district.teamCode}</span></TableCell>
                    <TableCell className="text-center">{district.students}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Criar Novo Distrito</CardTitle>
            <CardDescription>Preencha os dados para cadastrar uma nova escola.</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="schoolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da Escola</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Colégio Inovação" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="teamCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código de Equipe</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: INOV-2024-SP" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                 <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Criar Distrito
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
