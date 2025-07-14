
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
import { useToast } from '@/hooks/use-toast';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getUserByUsername } from '@/services/auth';
import type { User } from '@/types';


const formSchema = z.object({
  username: z.string().min(1, { message: 'Por favor, insira seu usuário.' }),
  password: z.string().min(1, { message: 'Por favor, insira sua senha.' }),
});


export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    signOut(auth);
    localStorage.removeItem('userId');
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });


  const handleGoogleLogin = async (user: User) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
        prompt: 'select_account',
    });
    
    try {
      const result = await signInWithPopup(auth, provider);
      // Confere se o e-mail do pop-up do Google é o mesmo do usuário no banco de dados.
      if (result.user.email?.toLowerCase() !== user.email?.toLowerCase()) {
        signOut(auth);
        toast({
          variant: 'destructive',
          title: 'Conta do Google Incorreta',
          description: `Por favor, faça login com a conta Google associada a este usuário: ${user.email}`,
        });
        return;
      }
      
      // Se deu certo, redireciona para a confirmação.
      router.push(`/login/confirm?username=${encodeURIComponent(user.username)}`);

    } catch (error: any) {
        if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
             toast({
                variant: 'destructive',
                title: 'Login com Google Falhou',
                description: 'Não foi possível autenticar com o Google. Tente novamente.',
            });
        }
    }
  }


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    try {
        const user = await getUserByUsername(values.username);

        if (!user) {
            toast({ variant: 'destructive', title: 'Falha no Login', description: 'Usuário ou senha inválidos.' });
            setIsLoading(false);
            return;
        }

        // Se o usuário for do tipo Google, inicia o fluxo do Google.
        if (user.authMethod === 'google') {
            await handleGoogleLogin(user);
        } else {
            // Se for do tipo senha, tenta logar com e-mail e senha.
            if (!user.email) {
                 toast({ variant: 'destructive', title: 'Erro de Configuração', description: 'Este usuário não possui um e-mail para login.' });
                 setIsLoading(false);
                 return;
            }
            await signInWithEmailAndPassword(auth, user.email, values.password);
            // Se o login for bem-sucedido, redireciona para a confirmação
            router.push(`/login/confirm?username=${encodeURIComponent(user.username)}`);
        }
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Falha no Login',
            description: 'Usuário ou senha inválidos.',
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
                    <Input placeholder="Digite seu usuário" {...field} autoComplete="username"/>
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
                      <Input type="password" placeholder="••••••••" {...field} autoComplete="current-password" />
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
