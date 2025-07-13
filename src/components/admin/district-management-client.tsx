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
import { PlusCircle, MoreVertical, Pencil, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { District } from '@/types';
import { addDistrict, deleteDistrict, getDistricts, updateDistrict } from '@/services/districts';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: 'O nome da escola é obrigatório (mínimo 3 caracteres).' }),
  teamCode: z.string().min(6, { message: 'O código da equipe é obrigatório (mínimo 6 caracteres).' }).regex(/^[a-zA-Z0-9-]+$/, 'O código deve ser alfanumérico e pode conter hífens.'),
});

type FormValues = z.infer<typeof formSchema>;


export function DistrictManagementClient({ initialDistricts }: {initialDistricts: District[]}) {
  const [districts, setDistricts] = React.useState<District[]>(initialDistricts);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      teamCode: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
        // Validação de unicidade (simulada)
        if (districts.some(d => d.name.toLowerCase() === values.name.toLowerCase())) {
            form.setError('name', { message: 'Este nome de escola já existe.' });
            return;
        }
        if (districts.some(d => d.teamCode.toUpperCase() === values.teamCode.toUpperCase())) {
            form.setError('teamCode', { message: 'Este código de equipe já está em uso.' });
            return;
        }

        const newDistrict = await addDistrict({ name: values.name, teamCode: values.teamCode.toUpperCase() });

        setDistricts(prev => [...prev, newDistrict]);
        toast({
        title: 'Distrito Criado!',
        description: `A escola "${values.name}" foi adicionada com sucesso.`,
        });
        form.reset();

    } catch (error) {
        toast({ title: 'Erro', description: 'Não foi possível criar o distrito.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleDelete = async (id: string) => {
      try {
          await deleteDistrict(id);
          setDistricts(prev => prev.filter(d => d.id !== id));
          toast({ title: 'Sucesso', description: 'Distrito excluído.' });
      } catch (error) {
          toast({ title: 'Erro', description: 'Não foi possível excluir o distrito.', variant: 'destructive' });
      }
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
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                ) : districts.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center h-24">Nenhum distrito encontrado.</TableCell></TableRow>
                ) : districts.map((district) => (
                  <TableRow key={district.id}>
                    <TableCell className="font-medium">{district.name}</TableCell>
                    <TableCell><span className="font-mono text-muted-foreground bg-muted px-2 py-1 rounded-md text-xs">{district.teamCode}</span></TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem disabled>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(district.id)} className="text-red-600 focus:text-red-500">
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
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da Escola</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Colégio Inovação" {...field} disabled={isSubmitting} />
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
                        <Input placeholder="Ex: INOV-2024-SP" {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                 <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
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
