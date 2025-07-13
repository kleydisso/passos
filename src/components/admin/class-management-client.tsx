'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { MoreVertical, Pencil, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import type { District, Teacher, Class } from '@/types';
import { addClass, deleteClass, updateClass } from '@/services/classes';

type CurrentUserRole = 'Super-Administrador' | 'Secretário';

interface ClassManagementClientProps {
  initialClasses: Class[];
  districts: District[];
  teachers: Teacher[];
  userRole?: CurrentUserRole;
}

const classFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: 'O nome da turma é obrigatório (mínimo 3 caracteres).' }),
  districtId: z.string().min(1, { message: 'Selecione um distrito.' }),
  teacherId: z.string().min(1, { message: 'Selecione um professor responsável.' }),
});

type ClassFormValues = z.infer<typeof classFormSchema>;

export function ClassManagementClient({ 
    initialClasses, 
    districts, 
    teachers,
    userRole = 'Super-Administrador' 
}: ClassManagementClientProps) {
  const [classes, setClasses] = React.useState<Class[]>(initialClasses);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [classToDelete, setClassToDelete] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      id: undefined,
      name: '',
      districtId: '',
      teacherId: '',
    },
  });

  const getDistrictName = (id: string) => districts.find((d) => d.id === id)?.name || 'N/A';
  const getTeacherName = (id: string) => teachers.find((t) => t.id === id)?.name || 'N/A';

  const handleAddNew = () => {
    form.reset({ id: undefined, name: '', districtId: '', teacherId: '' });
    setIsModalOpen(true);
  };

  const handleEdit = (cls: Class) => {
    form.reset({
        id: cls.id,
        name: cls.name,
        districtId: cls.districtId,
        teacherId: cls.teacherId,
    });
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!classToDelete) return;
    try {
        await deleteClass(classToDelete);
        setClasses((prev) => prev.filter((c) => c.id !== classToDelete));
        toast({
            title: 'Turma Excluída!',
            description: 'A turma foi removida com sucesso.',
        });
    } catch (error) {
        toast({ title: 'Erro', description: 'Não foi possível excluir a turma.', variant: 'destructive' });
    } finally {
        setClassToDelete(null);
    }
  };

  async function onSubmit(values: ClassFormValues) {
    setIsSubmitting(true);
    const isEditing = !!values.id;

    try {
        if (isEditing) {
            const { id, ...dataToUpdate } = values;
            await updateClass(id!, dataToUpdate);
            setClasses((prev) => prev.map((c) => (c.id === id ? { ...c, ...dataToUpdate } : c)));
            toast({
                title: 'Turma Atualizada!',
                description: `A turma "${values.name}" foi atualizada com sucesso.`,
            });
        } else {
            const newClass = await addClass(values as Omit<Class, 'id'>);
            newClass.studentCount = 0;
            setClasses((prev) => [...prev, newClass]);
            toast({
                title: 'Turma Criada!',
                description: `A turma "${values.name}" foi criada com sucesso.`,
            });
        }
        setIsModalOpen(false);
    } catch (error) {
        toast({ title: 'Erro', description: isEditing ? 'Não foi possível atualizar a turma.' : 'Não foi possível criar a turma.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  }

  const canDelete = userRole === 'Super-Administrador';

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Todas as Turmas</CardTitle>
            <CardDescription>Visualize, gerencie e adicione novas turmas aos distritos.</CardDescription>
          </div>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar Turma
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome da Turma</TableHead>
                <TableHead>Distrito (Escola)</TableHead>
                <TableHead>Professor Responsável</TableHead>
                <TableHead className="text-center">Nº de Alunos</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">Nenhuma turma encontrada.</TableCell>
                </TableRow>
              ) : classes.map((cls) => (
                <TableRow key={cls.id}>
                  <TableCell className="font-medium">{cls.name}</TableCell>
                  <TableCell>{getDistrictName(cls.districtId)}</TableCell>
                  <TableCell>{getTeacherName(cls.teacherId)}</TableCell>
                  <TableCell className="text-center">{cls.studentCount || 0}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menu</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(cls)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        {canDelete && (
                            <DropdownMenuItem onClick={() => setClassToDelete(cls.id)} className="text-red-500 focus:text-red-500">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                            </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{form.getValues('id') ? 'Editar Turma' : 'Criar Nova Turma'}</DialogTitle>
            <DialogDescription>Preencha os detalhes abaixo. Clique em salvar para finalizar.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da Turma</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Turma 3º Ano B" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="districtId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distrito (Escola)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um distrito" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {districts.map((dist) => (
                            <SelectItem key={dist.id} value={dist.id}>
                              {dist.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="teacherId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Professor</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um professor" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teachers.map((teacher) => (
                            <SelectItem key={teacher.id} value={teacher.id}>
                              {teacher.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={isSubmitting}>
                    Cancelar
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Salvar
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!classToDelete} onOpenChange={(open) => !open && setClassToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente a turma da plataforma.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setClassToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Sim, excluir turma</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
