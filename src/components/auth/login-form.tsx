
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
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import type { AuthResponse } from '@/types';

const formSchema = z.object({
  username: z.string().min(2, { message: 'O nome de usuário é obrigatório.' }),
  password: z.string(),
});

enum LoginType {
    NONE,
    COMMUNITY,
    GMAIL
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [loginType, setLoginType] = React.useState<LoginType>(LoginType.NONE);
  const debounceTimeout = React.useRef<NodeJS.Timeout | null>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const checkUsername = async (username: string) => {
      if (username.length < 3) {
          setLoginType(LoginType.NONE);
          return;
      }
      try {
          const user = await getUserByUsername(username);
          if (user?.email?.endsWith('@gmail.com')) {
              setLoginType(LoginType.GMAIL);
          } else if (user) {
              setLoginType(LoginType.COMMUNITY);
          } else {
              setLoginType(LoginType.NONE);
          }
      } catch (error) {
          setLoginType(LoginType.NONE);
      }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const username = e.target.value;
      form.setValue('username', username);
      setLoginType(LoginType.NONE);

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

  const handleGmailLogin = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
        prompt: 'select_account',
        auth_type: 'reauthenticate',
        login_hint: form.getValues('username'),
        hd: auth.config.authDomain || undefined,
    });

    try {
        const result = await signInWithPopup(auth, provider);
        const email = result.user.email;

        if (!email) {
            toast({
                variant: 'destructive',
                title: 'Falha no Login com Google',
                description: 'Não foi possível obter o e-mail da sua conta Google.',
            });
            setIsLoading(false);
            return;
        }

        const usersRef = collection(db, 'users');
        const q = query(
            usersRef,
            where('email', '==', email),
            where('status', '==', 'active'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            toast({
                variant: 'destructive',
                title: 'Usuário não encontrado',
                description: 'Seu e-mail do Google não está cadastrado ou está inativo na plataforma.',
            });
            setIsLoading(false);
            return;
        }

        const userDoc = querySnapshot.docs[0];
        const userData = userDoc.data();
        const authResponse: AuthResponse = {
            success: true,
            role: userData.role,
            userId: userDoc.id,
            name: userData.name,
        };
        
        if (typeof window !== 'undefined') {
            localStorage.setItem('userId', authResponse.userId || '');
        }
        const dashboardLink = getDashboardLink(authResponse.role?.toLowerCase().replace(' ', '-') || '');
        router.push(dashboardLink);

    } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user') {
            toast({
                variant: 'default',
                title: 'Login Cancelado',
                description: 'A janela de login com o Google foi fechada.',
            });
        } else {
             toast({
                variant: 'destructive',
                title: 'Erro no Login com Google',
                description: 'Ocorreu um erro inesperado. Tente novamente.',
            });
        }
    } finally {
        setIsLoading(false);
    }
  }

  const showPassword = loginType === LoginType.NONE;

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
                  <FormLabel>Usuário ou E-mail</FormLabel>
                  <FormControl>
                    <Input placeholder="seu.usuario ou seu@email.com" {...field} onChange={handleUsernameChange} autoComplete="username"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showPassword && (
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
             {loginType !== LoginType.NONE ? (
                <>
                    {loginType === LoginType.COMMUNITY && (
                        <Button onClick={handleCommunityLogin} type="button" variant="outline" className="w-full bg-orange-500 text-white hover:bg-orange-600 hover:text-white border-orange-500">
                            <AtSign className="mr-2 h-4 w-4" />
                            Continuar com @Community
                        </Button>
                    )}
                    {loginType === LoginType.GMAIL && (
                        <Button onClick={handleGmailLogin} type="button" variant="outline" className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.5 173.5 58.2L376.6 128H298c-37.3 0-68.9 28.4-74.8 65.8-17-23.4-44.5-38.2-76.2-38.2-58.5 0-106.3 47.7-106.3 106.3s47.7 106.3 106.3 106.3c30.1 0 56.6-12.6 76.2-32.9 2.5 5.2 5.3 10.2 8.3 15.2-1.6 22.8-2.5 45.7-2.5 69.1 0 2.2 0 4.3.1 6.4 5.9-1.3 11.9-2.3 18-2.3 12.3 0 24.1 1.7 35.4 4.8-10.4-24.8-16.5-52.2-16.5-81.2 0-54.5 22.1-104.2 58.1-139.7 15.1-14.6 33.1-26.3 53.1-34.9v-2.3c0-26.6-10.7-50.8-28.2-68.2z"></path></svg>
                            )}
                            Continuar com @Gmail
                        </Button>
                    )}

                    <div className="my-4 flex items-center">
                        <Separator className="flex-1" />
                        <span className="mx-4 text-xs text-muted-foreground">OU</span>
                        <Separator className="flex-1" />
                    </div>
                     <Button type="submit" variant="ghost" className="w-full" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Entrar com senha (Super-Admin)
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
