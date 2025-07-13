'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MoreVertical, Pencil, Trash2, Tag, List, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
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
} from '@/components/ui/alert-dialog'
import type { Course, Category } from '@/types';
import { addCategory, addCourse, deleteCategory, deleteCourse, updateCourse } from '@/services/courses';


interface CourseManagementClientProps {
  initialCourses: Course[];
  initialCategories: Category[];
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
  const [categories, setCategories] = React.useState<Category[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [courseToDelete, setCourseToDelete] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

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
    defaultValues: { name: '' }
  });

  const handleEdit = (course: Course) => {
    courseForm.reset(course);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    courseForm.reset({ id: undefined, title: '', description: '', category: '', teacher: '' });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
        await deleteCourse(id);
        setCourses(prev => prev.filter(c => c.id !== id));
        toast({ title: 'Curso Excluído!', description: 'O curso foi removido da plataforma.' });
    } catch(e) {
        toast({ title: 'Erro!', description: 'Não foi possível remover o curso.', variant: 'destructive' });
    } finally {
        setCourseToDelete(null);
    }
  }
  
  const handleAddCategory = async (values: z.infer<typeof categoryFormSchema>) => {
    if (categories.some(cat => cat.name.toLowerCase() === values.name.toLowerCase())) {
        categoryForm.setError('name', { message: 'Esta categoria já existe.' });
        return;
    }
    try {
        const newCategory = await addCategory({ name: values.name });
        setCategories(prev => [...prev, newCategory]);
        toast({ title: 'Categoria Adicionada!', description: `A categoria "${values.name}" foi criada.` });
        categoryForm.reset();
    } catch (e) {
         toast({ title: 'Erro!', description: 'Não foi possível adicionar a categoria.', variant: 'destructive' });
    }
  }
  
  const handleDeleteCategory = async (category: Category) => {
    if (courses.some(c => c.category === category.name)) {
        toast({
            variant: 'destructive',
            title: 'Erro ao Excluir',
            description: 'Não é possível excluir uma categoria que está sendo usada por um ou mais cursos.'
        });
        return;
    }
    try {
        await deleteCategory(category.id);
        setCategories(prev => prev.filter(cat => cat.id !== category.id));
        toast({ title: 'Categoria Excluída!', description: `A categoria "${category.name}" foi removida.` });
    } catch(e) {
        toast({ title: 'Erro!', description: 'Não foi possível remover a categoria.', variant: 'destructive' });
    }
  }

  async function onCourseSubmit(values: z.infer<typeof courseFormSchema>) {
    setIsSubmitting(true);
    const isEditing = !!values.id;

    try {
        if (isEditing) {
            await updateCourse(values.id!, values);
            setCourses(prev => prev.map(c => c.id === values.id ? { ...c, ...values } as Course : c));
            toast({ title: 'Curso Atualizado!', description: `O curso "${values.title}" foi atualizado.` });
        } else {
            const newCourseData: Omit<Course, 'id'> = { ...values, status: 'draft', students: 0 };
            const newCourse = await addCourse(newCourseData);
            setCourses(prev => [...prev, newCourse]);
            toast({ title: 'Curso Criado!', description: `O curso "${values.title}" foi criado como rascunho.` });
        }
        setIsModalOpen(false);
        courseForm.reset();
    } catch (error) {
        toast({ title: 'Erro!', description: 'Não foi possível salvar o curso.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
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
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                     {courses.length === 0 ? (
                         <TableRow><TableCell colSpan={5} className="text-center h-24">Nenhum curso encontrado.</TableCell></TableRow>
                     ) : courses.map((course) => (
                        <TableRow key={course.id}>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell>{course.category}</TableCell>
                        <TableCell>{course.teacher}</TableCell>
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
                                <DropdownMenuItem onClick={() => setCourseToDelete(course.id)} className="text-red-500 focus:text-red-500">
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
                             <Badge key={cat.id} variant="secondary" className="text-base font-normal group">
                                {cat.name}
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
                      <Input placeholder="Ex: Matemática Financeira" {...field} disabled={isSubmitting} />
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
                      <Textarea placeholder="Descreva os objetivos e o conteúdo do curso..." {...field} disabled={isSubmitting}/>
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
                       <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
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
                        <Input placeholder="Ex: Prof. João da Silva" {...field} disabled={isSubmitting}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={isSubmitting}>Cancelar</Button>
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
