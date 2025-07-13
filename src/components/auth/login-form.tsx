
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
  const [isCommunityUser, setIsCommunityUser] = React.useState(false);
  const debounceTimeout = React.useRef<NodeJS.Timeout | null>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const checkUsername = async (username: string) => {
      if (username.length < 3 || username.toLowerCase() === 'admin') {
          setIsCommunityUser(false);
          return;
      }
      try {
          const user = await getUserByUsername(username);
          setIsCommunityUser(!!user);
      } catch (error) {
          setIsCommunityUser(false);
      }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const username = e.target.value;
      form.setValue('username', username);
      setIsCommunityUser(false);

      if (debounceTimeout.current) {
          clearTimeout(debounceTimeout.current);
      }
      
      debounceTimeout.current = setTimeout(() => {
          checkUsername(username);
      }, 500);
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    try {
        // A lógica de login com senha só se aplica ao admin agora.
        const result = await login(values.username, values.password);

        if (result.success && result.role) {
             if (typeof window !== 'undefined') {
                localStorage.setItem('userId', result.userId || '');
             }
             const dashboardLink = getDashboardLink(result.role.toLowerCase().replace(' ', '-'));
             router.push(dashboardLink);
             return;
        }
        
        toast({
            variant: 'destructive',
            title: 'Falha no Login',
            description: result.error || 'Usuário ou senha inválidos.',
        });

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
                    <Input placeholder="seu.usuario" {...field} onChange={handleUsernameChange} autoComplete="username"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!isCommunityUser && (
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} autoComplete="current-password" />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            )}
             {isCommunityUser ? (
                <>
                    <div className="my-4 flex items-center">
                        <Separator className="flex-1" />
                        <span className="mx-4 text-xs text-muted-foreground">OU</span>
                        <Separator className="flex-1" />
                    </div>
                    <Button onClick={handleCommunityLogin} type="button" variant="outline" className="w-full bg-orange-500 text-white hover:bg-orange-600 hover:text-white border-orange-500">
                        <AtSign className="mr-2 h-4 w-4" />
                        Continuar com @Community
                    </Button>
                </>
             ) : (
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Entrar
                </Button>
             )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
