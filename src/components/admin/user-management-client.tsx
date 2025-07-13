
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MoreVertical, Pencil, Trash2, KeyRound, X, Loader2, AtSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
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
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import type { User, District, Class } from '@/types';
import { addUser, deleteUser, resetUserPassword, updateUser } from '@/services/users';
import { cn } from '@/lib/utils';

type CurrentUserRole = 'Super-Administrador' | 'Diretora Social' | 'Secretário' | 'Diretor';

interface UserManagementClientProps {
  initialUsers: User[];
  availableDistricts: District[];
  availableClasses: Class[];
  userRole?: CurrentUserRole;
  availableRoles?: string[];
}

const userFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, { message: 'O nome é obrigatório (mínimo 3 caracteres).' }),
  username: z.string().min(3, { message: 'O nome de usuário é obrigatório.' }).regex(/^[a-z0-9_.]+$/, 'Use apenas letras minúsculas, números, pontos e underscores.'),
  email: z.string().email({ message: 'Por favor, insira um e-mail válido.' }).optional().or(z.literal('')),
  role: z.string().min(1, { message: 'Selecione um cargo.' }),
  district: z.array(z.string()),
  classId: z.string().optional(),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  isCommunityLogin: z.boolean().default(false),
  isGmailLogin: z.boolean().default(false),
  status: z.boolean().default(true),
}).refine(data => data.role !== 'Aluno' || (data.role === 'Aluno' && !!data.classId), {
    message: "A turma é obrigatória para alunos.",
    path: ["classId"],
}).refine(data => {
    if (data.isCommunityLogin || data.isGmailLogin) return true;
    if (data.id) return true; // Se estiver editando, senha não é obrigatória.
    if (!data.password || data.password.length < 8) {
        return false;
    }
    return data.password === data.confirmPassword;
}, {
    message: "As senhas não coincidem ou são muito curtas (mínimo 8 caracteres).",
    path: ["confirmPassword"],
}).refine(data => {
    if (data.role === 'Super-Administrador') return true;
    if (data.district.length < 1) return false;
    return true;
}, {
    message: "Selecione pelo menos um distrito.",
    path: ["district"],
}).refine(data => {
    if (data.role !== 'Diretora Social' && data.district.length > 1) {
        return false;
    }
    return true;
}, {
    message: "Apenas a Diretora Social pode ser associada a múltiplos distritos.",
    path: ["district"],
});


type UserFormValues = z.infer<typeof userFormSchema>;

const passwordFormSchema = z.object({
    password: z.string().min(8, { message: 'A nova senha deve ter pelo menos 8 caracteres.' }),
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;

const defaultRoles = ['Super-Administrador', 'Secretário', 'Diretor', 'Coordenador', 'Professor', 'Aluno', 'Editor', 'Diretora Social'];

export function UserManagementClient({ 
    initialUsers, 
    availableDistricts, 
    availableClasses,
    userRole = 'Super-Administrador',
    availableRoles = defaultRoles
}: UserManagementClientProps) {
  const [users, setUsers] = React.useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [userToDelete, setUserToDelete] = React.useState<string | null>(null);
  const [userToResetPassword, setUserToResetPassword] = React.useState<User | null>(null);
  const [districtFilter, setDistrictFilter] = React.useState('all');
  const [roleFilter, setRoleFilter] = React.useState('all');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { toast } = useToast();

  const userForm = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      id: undefined,
      name: '',
      username: '',
      email: '',
      role: '',
      district: [],
      classId: '',
      password: '',
      confirmPassword: '',
      isCommunityLogin: false,
      isGmailLogin: false,
      status: true,
    },
  });
  
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const watchRole = userForm.watch('role');
  const watchUsername = userForm.watch('username');
  const watchEmail = userForm.watch('email');
  const isCommunityLogin = userForm.watch('isCommunityLogin');
  const isGmailLogin = userForm.watch('isGmailLogin');
  const isEditing = !!userForm.watch('id');

  const handleEdit = (user: User) => {
    userForm.reset({
      ...user,
      password: '',
      confirmPassword: '',
      status: user.status === 'active',
      isCommunityLogin: false,
      isGmailLogin: false,
    });
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    userForm.reset({
      id: undefined,
      name: '',
      username: '',
      email: '',
      role: '',
      district: [],
      classId: '',
      password: '',
      confirmPassword: '',
      isCommunityLogin: false,
      isGmailLogin: false,
      status: true,
    });
    setIsModalOpen(true);
  };
  
  const handleDelete = async (id: string) => {
    try {
        await deleteUser(id);
        setUsers(prev => prev.filter(u => u.id !== id));
        toast({ title: 'Usuário Excluído!', description: 'O usuário foi removido da plataforma.' });
    } catch(e) {
        toast({ title: 'Erro!', description: 'Não foi possível remover o usuário.', variant: 'destructive' });
    } finally {
        setUserToDelete(null);
    }
  }

  const handleResetPassword = (user: User) => {
    setUserToResetPassword(user);
    passwordForm.reset();
  }

  async function onUserSubmit(values: UserFormValues) {
    setIsSubmitting(true);
    const isEditing = !!values.id;

    if (!isEditing && !values.isCommunityLogin && !values.isGmailLogin && (!values.password || values.password.length < 8)) {
        userForm.setError("password", { message: "A senha é obrigatória (mínimo 8 caracteres)."});
        setIsSubmitting(false);
        return;
    }

    try {
        const userData: Omit<User, 'id'> = {
            name: values.name,
            username: values.username,
            email: values.email || undefined,
            role: values.role,
            district: values.role === 'Super-Administrador' ? [] : values.district,
            status: values.status ? 'active' : 'inactive',
            classId: values.role === 'Aluno' ? values.classId : undefined
        };

        if (isEditing) {
            await updateUser(values.id!, userData);
            setUsers(prev => prev.map(u => (u.id === values.id ? {id: values.id!, ...userData} : u)));
            toast({ title: 'Usuário Atualizado!', description: `Os dados de "${values.name}" foram atualizados.` });
        } else {
            const newUser = await addUser(userData);
            setUsers(prev => [...prev, newUser]);
            toast({ title: 'Usuário Criado!', description: `O usuário "${values.name}" foi adicionado.` });
        }
        setIsModalOpen(false);
    } catch (error) {
        toast({ title: 'Erro!', description: 'Não foi possível salvar o usuário.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  }

  async function onPasswordSubmit(values: PasswordFormValues) {
    if (!userToResetPassword) return;
    setIsSubmitting(true);
    try {
        await resetUserPassword(userToResetPassword.id, values.password);
        toast({ title: 'Senha Atualizada!', description: `A senha de ${userToResetPassword.name} foi redefinida.` });
        setUserToResetPassword(null);
    } catch (error) {
        toast({ title: 'Erro!', description: 'Não foi possível redefinir a senha.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  }

  const getStatusVariant = (status: string): "default" | "secondary" => {
    return status === 'active' ? 'default' : 'secondary';
  }

  const filteredUsers = users.filter(user => {
    const districtMatch = districtFilter === 'all' || user.district.includes(districtFilter);
    const roleMatch = roleFilter === 'all' || user.role === roleFilter;
    
    if (userRole === 'Super-Administrador') {
      return districtMatch && roleMatch;
    }
    
    // Filtro para outros cargos como Diretor, Secretário, etc.
    if (user.role !== 'Super-Administrador') {
      const allowedRoles = ['Professor', 'Aluno'];
      return districtMatch && roleMatch && allowedRoles.includes(user.role);
    }

    return false; // Esconde Super-Admin de outros cargos
  });
  
  const getDistrictName = (districtId: string) => availableDistricts.find(d => d.id === districtId)?.name || districtId;

  const displayDistrict = (user: User) => {
    if (user.role === 'Super-Administrador') return 'Global';
    if (user.district.length > 1) {
      return 'Vários';
    }
    return user.district[0] ? getDistrictName(user.district[0]) : 'N/A';
  }

  const canDelete = userRole === 'Super-Administrador';
  const canOnlyResetPassword = userRole === 'Diretora Social' || userRole === 'Diretor';
  // Apenas o Super-Admin pode criar e editar
  const canCreateOrEdit = userRole === 'Super-Administrador';

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
             <div>
                <CardTitle>Todos os Usuários</CardTitle>
                <CardDescription>Visualize, gerencie e adicione novos usuários.</CardDescription>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                 <Select value={districtFilter} onValueChange={setDistrictFilter}>
                    <SelectTrigger className="w-full sm:w-[250px]">
                        <SelectValue placeholder="Filtrar por distrito..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos os Distritos</SelectItem>
                        {availableDistricts.map(dist => (
                            <SelectItem key={dist.id} value={dist.id}>{dist.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filtrar por cargo..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos os Cargos</SelectItem>
                        {availableRoles.map(role => (
                            <SelectItem key={role} value={role}>{role}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {canCreateOrEdit && (
                    <Button onClick={handleAddNew} className="flex-shrink-0">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Adicionar
                    </Button>
                )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Distrito</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                 <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      Nenhum usuário encontrado.
                    </TableCell>
                  </TableRow>
              ) : filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                        <span>{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email || 'E-mail não informado'}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>{displayDistrict(user)}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={getStatusVariant(user.status)}>
                      {user.status === 'active' ? 'Ativo' : 'Inativo'}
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
                        {canCreateOrEdit && (
                          <DropdownMenuItem onClick={() => handleEdit(user)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                        )}
                         {(canCreateOrEdit || canOnlyResetPassword) && (
                            <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                                <KeyRound className="mr-2 h-4 w-4" />
                                Redefinir Senha
                            </DropdownMenuItem>
                         )}
                        {canDelete && user.role !== 'Super-Administrador' && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => setUserToDelete(user.id)} className="text-red-500 focus:text-red-500">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                                </DropdownMenuItem>
                            </>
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
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>{userForm.getValues('id') ? 'Editar Usuário' : 'Criar Novo Usuário'}</DialogTitle>
            <DialogDescription>
              Preencha os detalhes abaixo. Clique em salvar para finalizar.
            </DialogDescription>
          </DialogHeader>
          <Form {...userForm}>
            <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-4 py-4">
               <div className="space-y-2">
                 <h4 className="text-sm font-medium">Dados de Identificação</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={userForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome Completo</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: João da Silva" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                        control={userForm.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>E-mail</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="Ex: joao.silva@email.com" {...field} disabled={isGmailLogin} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                 </div>
               </div>
                
                {!isEditing && (
                    <>
                        <Separator />
                        <div className="space-y-2">
                            <h4 className="text-sm font-medium">Credenciais de Acesso</h4>
                            <div className="space-y-4 rounded-md border p-4">
                                <FormField
                                    control={userForm.control}
                                    name="username"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Usuário</FormLabel>
                                            <FormControl>
                                                <Input placeholder="joao.silva" {...field} disabled={isCommunityLogin} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {!isEditing && watchUsername && watchUsername.length >= 3 && !isCommunityLogin && !isGmailLogin && (
                                     <Button type="button" variant="outline" className="w-full" onClick={() => userForm.setValue('isCommunityLogin', true)}>
                                        <AtSign className="mr-2 h-4 w-4" />
                                        Continuar com @Community
                                     </Button>
                                )}

                                {!isEditing && watchEmail && watchEmail.endsWith('@gmail.com') && !isCommunityLogin && !isGmailLogin && (
                                     <Button type="button" variant="outline" className="w-full" onClick={() => userForm.setValue('isGmailLogin', true)}>
                                        <AtSign className="mr-2 h-4 w-4" />
                                        Continuar com @Gmail
                                     </Button>
                                )}
                                
                                <div className={cn("space-y-4", (isCommunityLogin || isGmailLogin) && "opacity-50")}>
                                     <FormField
                                        control={userForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Senha</FormLabel>
                                                <FormControl>
                                                    <Input type="password" placeholder="Mínimo 8 caracteres" {...field} disabled={isCommunityLogin || isGmailLogin} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirmar Senha</FormLabel>
                                                <FormControl>
                                                    <Input type="password" placeholder="Repita a senha" {...field} disabled={isCommunityLogin || isGmailLogin} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                {isCommunityLogin && (
                                    <div className="text-sm text-center text-muted-foreground p-2 bg-muted rounded-md">
                                        Login com @Community ativado. Não é necessário definir uma senha.
                                        <Button variant="link" size="sm" className="h-auto p-0 ml-1" onClick={() => userForm.setValue('isCommunityLogin', false)}>
                                            Cancelar
                                        </Button>
                                    </div>
                                )}
                                 {isGmailLogin && (
                                    <div className="text-sm text-center text-muted-foreground p-2 bg-muted rounded-md">
                                        Login com @Gmail ativado. Não é necessário definir uma senha.
                                        <Button variant="link" size="sm" className="h-auto p-0 ml-1" onClick={() => userForm.setValue('isGmailLogin', false)}>
                                            Cancelar
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}


              <Separator />
              
              <div className="space-y-4">
                 <h4 className="text-sm font-medium">Dados de Alocação</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={userForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cargo</FormLabel>
                          <Select onValueChange={(value) => {
                            field.onChange(value)
                            if (value !== 'Diretora Social') {
                                userForm.setValue('district', userForm.getValues('district').slice(0, 1));
                            }
                          }} defaultValue={field.value}>
                              <FormControl>
                              <SelectTrigger>
                                  <SelectValue placeholder="Selecione um cargo" />
                              </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                              {availableRoles.map(role => (
                                  <SelectItem key={role} value={role}>{role}</SelectItem>
                              ))}
                              </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {watchRole && watchRole !== 'Super-Administrador' && (
                      <>
                        {watchRole !== 'Diretora Social' ? (
                            <FormField
                                control={userForm.control}
                                name="district"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Distrito (Escola)</FormLabel>
                                    <Select onValueChange={(value) => field.onChange([value])} value={field.value?.[0] || ''}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione um distrito" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                        {availableDistricts.map(dist => (
                                            <SelectItem key={dist.id} value={dist.id}>{dist.name}</SelectItem>
                                        ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ) : (
                            <FormField
                                control={userForm.control}
                                name="district"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Distritos Gerenciados</FormLabel>
                                        <Select onValueChange={(value) => field.onChange(Array.from(new Set([...field.value, value])))} >
                                            <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione os distritos" />
                                            </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {availableDistricts.map(c => (
                                                    <SelectItem key={c.id} value={c.id} disabled={field.value?.includes(c.id)}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <div className="flex flex-wrap gap-1 pt-2">
                                            {field.value.map(districtId => (
                                                <div key={districtId} className="flex items-center gap-1 bg-muted text-muted-foreground text-xs font-medium rounded-full px-2 py-0.5">
                                                    {getDistrictName(districtId)}
                                                    <button type="button" onClick={() => field.onChange(field.value.filter(id => id !== districtId))} className="rounded-full hover:bg-muted-foreground/20">
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                      </>
                    )}
                </div>

                {watchRole === 'Aluno' && (
                     <FormField
                        control={userForm.control}
                        name="classId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Turma</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma turma" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {availableClasses.map(cls => (
                                    <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                )}
              </div>

             
              <FormField
                control={userForm.control}
                name="status"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm !mt-6">
                        <div className="space-y-0.5">
                            <FormLabel>Status</FormLabel>
                            <FormDescription>
                                Usuários inativos não podem acessar a plataforma.
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                    </FormItem>
                )}
                />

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
      
       <Dialog open={!!userToResetPassword} onOpenChange={() => setUserToResetPassword(null)}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Redefinir Senha</DialogTitle>
                <DialogDescription>
                    Defina uma nova senha para o usuário <span className="font-medium text-foreground">{userToResetPassword?.name}</span>.
                </DialogDescription>
            </DialogHeader>
             <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                     <FormField
                        control={passwordForm.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nova Senha</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="••••••••" {...field} disabled={isSubmitting} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={passwordForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirmar Nova Senha</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="••••••••" {...field} disabled={isSubmitting} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancelar</Button></DialogClose>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Redefinir Senha
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o usuário da plataforma.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => userToDelete && handleDelete(userToDelete)}>
              Sim, excluir usuário
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
