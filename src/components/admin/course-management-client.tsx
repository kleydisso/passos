'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MoreVertical, Pencil, Trash2, Tag, List, X } from 'lucide-react';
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
  initialCategories: string[];
}

const courseFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3, { message: 'O título do curso é obrigatório (mínimo 3 caracteres).' }),
  description: z.string().min(10, { message: 'A descrição é obrigatória (mínimo 10 caracteres).' }),
  category: z.string().min(1, { message: 'Selecione uma categoria.' }),
  teacher: z.string().min(3, { message: 'O nome do professor é obrigatório.' }),
});

const categoryFormSchema = z.object({
    name: z.string().min(3, { message: 'O nome da categoria é obrigatório (mínimo 3 caracteres).' })
});

export function CourseManagementClient({ initialCourses, initialCategories }: CourseManagementClientProps) {
  const [courses, setCourses] = React.useState<Course[]>(initialCourses);
  const [categories, setCategories] = React.useState<string[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [courseToDelete, setCourseToDelete] = React.useState<string | null>(null);

  const { toast } = useToast();

  const courseForm = useForm<z.infer<typeof courseFormSchema>>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      id: undefined,
      title: '',
      description: '',
      category: '',
      teacher: '',
    },
  });

  const categoryForm = useForm<z.infer<typeof categoryFormSchema>>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: ''
    }
  });

  const handleEdit = (course: Course) => {
    courseForm.reset(course);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    courseForm.reset({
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
  
  const handleAddCategory = (values: z.infer<typeof categoryFormSchema>) => {
    if (categories.some(cat => cat.toLowerCase() === values.name.toLowerCase())) {
        categoryForm.setError('name', { message: 'Esta categoria já existe.' });
        return;
    }
    setCategories(prev => [...prev, values.name]);
    toast({
        title: 'Categoria Adicionada!',
        description: `A categoria "${values.name}" foi criada.`
    });
    categoryForm.reset();
  }
  
  const handleDeleteCategory = (categoryName: string) => {
    if (courses.some(c => c.category === categoryName)) {
        toast({
            variant: 'destructive',
            title: 'Erro ao Excluir',
            description: 'Não é possível excluir uma categoria que está sendo usada por um ou mais cursos.'
        });
        return;
    }
    setCategories(prev => prev.filter(cat => cat !== categoryName));
     toast({
        title: 'Categoria Excluída!',
        description: `A categoria "${categoryName}" foi removida.`
    });
  }


  function onCourseSubmit(values: z.infer<typeof courseFormSchema>) {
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
    courseForm.reset();
  }
  
  const getStatusVariant = (status: string): "default" | "secondary" => {
    return status === 'active' ? 'default' : 'secondary';
  }

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-end">
                <Button onClick={handleAddNew}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Novo Curso
                </Button>
            </div>
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2"><List className="h-5 w-5" /> Lista de Cursos</CardTitle>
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
        </div>
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Tag className="h-5 w-5" /> Gerenciar Categorias</CardTitle>
                    <CardDescription>Adicione ou remova categorias (matérias) de cursos.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...categoryForm}>
                        <form onSubmit={categoryForm.handleSubmit(handleAddCategory)} className="flex items-start gap-2">
                             <FormField
                                control={categoryForm.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem className="flex-grow">
                                        <FormControl>
                                            <Input placeholder="Ex: Química" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <Button type="submit" variant="outline" size="icon">
                                    <PlusCircle className="h-4 w-4" />
                                </Button>
                        </form>
                    </Form>
                    <div className="mt-4 space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground">Categorias existentes:</h4>
                        <div className="flex flex-wrap gap-2">
                        {categories.map(cat => (
                             <Badge key={cat} variant="secondary" className="text-base font-normal group">
                                {cat}
                                <button onClick={() => handleDeleteCategory(cat)} className="ml-2 rounded-full opacity-50 group-hover:opacity-100 hover:bg-muted-foreground/20">
                                    <X className="h-3 w-3" />
                                </button>
                             </Badge>
                        ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
      

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>{courseForm.getValues('id') ? 'Editar Curso' : 'Criar Novo Curso'}</DialogTitle>
            <DialogDescription>
              Preencha os detalhes abaixo. Clique em salvar para finalizar.
            </DialogDescription>
          </DialogHeader>
          <Form {...courseForm}>
            <form onSubmit={courseForm.handleSubmit(onCourseSubmit)} className="space-y-4 py-4">
              <FormField
                control={courseForm.control}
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
                control={courseForm.control}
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
                  control={courseForm.control}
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
                                {categories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={courseForm.control}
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
