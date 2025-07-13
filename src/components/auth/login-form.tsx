
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { login } from '@/services/auth';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  username: z.string().min(2, { message: 'O nome de usuário é obrigatório.' }),
  password: z.string().min(1, { message: 'A senha é obrigatória.' }),
});

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
        const result = await login(values.username, values.password);

        if (result.success && result.role) {
             if (typeof window !== 'undefined') {
                localStorage.setItem('userId', result.userId || '');
             }

             switch (result.role) {
                case 'Super-Administrador':
                    router.push('/admin');
                    break;
                case 'Secretário':
                    router.push('/secretary');
                    break;
                case 'Diretor':
                    router.push('/director');
                    break;
                case 'Coordenador':
                     router.push('/admin');
                    break;
                case 'Editor':
                     router.push('/admin');
                    break;
                case 'Diretora Social':
                    router.push('/social-director');
                    break;
                case 'Professor':
                    router.push('/teacher');
                    break;
                case 'Aluno':
                    router.push('/student');
                    break;
                default:
                    router.push('/student');
            }
        } else {
             toast({
                variant: 'destructive',
                title: 'Falha no Login',
                description: result.error || 'Usuário ou senha inválidos.',
            });
        }
    } catch (error) {
         toast({
            variant: 'destructive',
            title: 'Erro no Servidor',
            description: 'Não foi possível conectar. Tente novamente mais tarde.',
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Usuário</FormLabel>
                  <FormControl>
                    <Input placeholder="seu.usuario" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Entrar
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
