'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MoreVertical, Pencil, Trash2, Users, FileText, CheckCircle, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { v4 as uuidv4 } from 'uuid';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  teacher: string;
  students: number;
  status: 'active' | 'draft';
};

interface CourseManagementClientProps {
  initialCourses: Course[];
}

const formSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, { message: 'O título do curso é obrigatório (mínimo 3 caracteres).' }),
  description: z.string().min(10, { message: 'A descrição é obrigatória (mínimo 10 caracteres).' }),
  category: z.string().min(1, { message: 'Selecione uma categoria.' }),
  teacher: z.string().min(3, { message: 'O nome do professor é obrigatório.' }),
});

const availableCategories = ['Ciências Exatas', 'Ciências Humanas', 'Linguagens', 'Tecnologia', 'Artes'];

export function CourseManagementClient({ initialCourses }: CourseManagementClientProps) {
  const [courses, setCourses] = React.useState<Course[]>(initialCourses);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [courseToDelete, setCourseToDelete] = React.useState<string | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: undefined,
      title: '',
      description: '',
      category: '',
      teacher: '',
    },
  });

  const handleEdit = (course: Course) => {
    form.reset(course);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    form.reset({
      id: undefined,
      title: '',
      description: '',
      category: '',
      teacher: '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    toast({
      title: 'Curso Excluído!',
      description: 'O curso foi removido da plataforma.',
    });
    setCourseToDelete(null);
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    const isEditing = !!values.id;

    if (isEditing) {
      setCourses(prev => prev.map(c => c.id === values.id ? { ...c, ...values } : c));
      toast({
        title: 'Curso Atualizado!',
        description: `O curso "${values.title}" foi atualizado com sucesso.`,
      });
    } else {
      const newCourse: Course = {
        ...values,
        id: uuidv4(),
        students: 0,
        status: 'draft',
      };
      setCourses(prev => [...prev, newCourse]);
      toast({
        title: 'Curso Criado!',
        description: `O curso "${values.title}" foi criado como rascunho.`,
      });
    }

    setIsModalOpen(false);
    form.reset();
  }
  
  const getStatusVariant = (status: string): "default" | "secondary" => {
    return status === 'active' ? 'default' : 'secondary';
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Novo Curso
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Lista de Cursos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título do Curso</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Professor</TableHead>
                <TableHead className="text-center">Alunos</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.title}</TableCell>
                  <TableCell>{course.category}</TableCell>
                  <TableCell>{course.teacher}</TableCell>
                  <TableCell className="text-center">{course.students}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={getStatusVariant(course.status)}>
                       {course.status === 'active' ? 'Ativo' : 'Rascunho'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menu</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(course)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => setCourseToDelete(course.id)}>
                          <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                          <span className="text-red-500">Excluir</span>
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

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>{form.getValues('id') ? 'Editar Curso' : 'Criar Novo Curso'}</DialogTitle>
            <DialogDescription>
              Preencha os detalhes abaixo. Clique em salvar para finalizar.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título do Curso</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Matemática Financeira" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Descreva os objetivos e o conteúdo do curso..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {availableCategories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="teacher"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Professor Responsável</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Prof. João da Silva" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancelar</Button>
                  </DialogClose>
                  <Button type="submit">Salvar</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
       <AlertDialog open={!!courseToDelete} onOpenChange={(open) => !open && setCourseToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o curso da plataforma.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCourseToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => courseToDelete && handleDelete(courseToDelete)}>
              Sim, excluir curso
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
