// src/components/profile/profile-settings-client.tsx
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { updateUser, updateUserPassword } from '@/services/users';
import { Separator } from '../ui/separator';

interface ProfileSettingsClientProps {
    userId: string;
    initialName: string;
}

const nameFormSchema = z.object({
  name: z.string().min(3, { message: 'O nome deve ter pelo menos 3 caracteres.' }),
});

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, { message: 'A senha atual é obrigatória.' }),
  newPassword: z.string().min(8, { message: 'A nova senha deve ter pelo menos 8 caracteres.' }),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "As novas senhas não coincidem.",
    path: ["confirmPassword"],
});


export function ProfileSettingsClient({ userId, initialName }: ProfileSettingsClientProps) {
  const { toast } = useToast();
  const [isNameSubmitting, setIsNameSubmitting] = React.useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = React.useState(false);

  const nameForm = useForm<z.infer<typeof nameFormSchema>>({
    resolver: zodResolver(nameFormSchema),
    defaultValues: { name: initialName },
  });

  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    },
  });

  const onNameSubmit = async (values: z.infer<typeof nameFormSchema>) => {
    setIsNameSubmitting(true);
    try {
        await updateUser(userId, { name: values.name });
        toast({ title: "Sucesso!", description: "Seu nome foi atualizado." });
    } catch (error: any) {
        toast({ variant: 'destructive', title: "Erro", description: error.message || "Não foi possível atualizar o nome." });
    } finally {
        setIsNameSubmitting(false);
    }
  }

  const onPasswordSubmit = async (values: z.infer<typeof passwordFormSchema>) => {
    setIsPasswordSubmitting(true);
    try {
        await updateUserPassword(userId, values.currentPassword, values.newPassword);
        toast({ title: "Sucesso!", description: "Sua senha foi alterada." });
        passwordForm.reset();
    } catch (error: any) {
         toast({ variant: 'destructive', title: "Erro", description: error.message || "Não foi possível alterar a senha." });
    } finally {
        setIsPasswordSubmitting(false);
    }
  }


  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <Form {...nameForm}>
            <form onSubmit={nameForm.handleSubmit(onNameSubmit)}>
                <CardHeader>
                    <CardTitle>Informações Pessoais</CardTitle>
                    <CardDescription>Atualize seu nome de exibição.</CardDescription>
                </CardHeader>
                <CardContent>
                    <FormField
                    control={nameForm.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                            <Input placeholder="Seu nome completo" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isNameSubmitting}>
                        {isNameSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Salvar Nome
                    </Button>
                </CardFooter>
            </form>
        </Form>
      </Card>

      <Card>
         <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                <CardHeader>
                    <CardTitle>Alterar Senha</CardTitle>
                    <CardDescription>Para sua segurança, escolha uma senha forte.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <FormField
                        control={passwordForm.control}
                        name="currentPassword"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Senha Atual</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nova Senha</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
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
                                <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
                <CardFooter>
                     <Button type="submit" disabled={isPasswordSubmitting}>
                        {isPasswordSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Alterar Senha
                    </Button>
                </CardFooter>
            </form>
        </Form>
      </Card>
    </div>
  );
}
