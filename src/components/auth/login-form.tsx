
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
import { Loader2, AtSign } from 'lucide-react';
import { login, getUserByUsername } from '@/services/auth';
import { useToast } from '@/hooks/use-toast';
import { getDashboardLink } from '@/lib/utils';
import { Separator } from '../ui/separator';

const formSchema = z.object({
  username: z.string().min(2, { message: 'O nome de usuário é obrigatório.' }),
  password: z.string(),
});

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showCommunityButton, setShowCommunityButton] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setShowCommunityButton(false);

    try {
        // Tenta fazer login com senha (principalmente para o admin)
        const result = await login(values.username, values.password);

        if (result.success && result.role) {
             if (typeof window !== 'undefined') {
                localStorage.setItem('userId', result.userId || '');
             }
             const dashboardLink = getDashboardLink(result.role.toLowerCase().replace(' ', '-'));
             router.push(dashboardLink);
             return; // Finaliza a função se o login com senha for bem-sucedido
        }
        
        // Se o login com senha falhar, verifica se é um usuário @Community
        if (values.password === '') {
            const communityUser = await getUserByUsername(values.username);
            if (communityUser) {
                setShowCommunityButton(true);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Falha no Login',
                    description: 'Usuário ou senha inválidos.',
                });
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

  const handleCommunityLogin = () => {
    const username = form.getValues('username');
    router.push(`/login/confirm?username=${username}`);
  };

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
                    <Input placeholder="seu.usuario" {...field} onChange={(e) => {
                        field.onChange(e);
                        setShowCommunityButton(false);
                    }}/>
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
        {showCommunityButton && (
            <>
                <div className="my-4 flex items-center">
                    <Separator className="flex-1" />
                    <span className="mx-4 text-xs text-muted-foreground">OU</span>
                    <Separator className="flex-1" />
                </div>
                <Button onClick={handleCommunityLogin} variant="outline" className="w-full bg-orange-500 text-white hover:bg-orange-600 hover:text-white border-orange-500">
                    <AtSign className="mr-2 h-4 w-4" />
                    Continuar com @Community
                </Button>
            </>
        )}
      </CardContent>
    </Card>
  );
}
