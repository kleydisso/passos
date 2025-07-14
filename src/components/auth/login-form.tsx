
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
import { getUserByUsername, type UserWithAuthMethod } from '@/services/auth';
import { useDebounce } from 'use-debounce';


const formSchema = z.object({
  username: z.string().min(1, { message: 'Por favor, insira seu usuário.' }),
  password: z.string().min(1, { message: 'Por favor, insira sua senha.' }),
});


export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [userData, setUserData] = React.useState<UserWithAuthMethod | null>(null);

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

  const usernameValue = form.watch('username');
  const [debouncedUsername] = useDebounce(usernameValue, 500);

  React.useEffect(() => {
    async function fetchUser() {
        if (debouncedUsername) {
            const user = await getUserByUsername(debouncedUsername);
            setUserData(user);
        } else {
            setUserData(null);
        }
    }
    fetchUser();
  }, [debouncedUsername]);


  const handleGoogleLogin = async () => {
    if (!userData || !userData.email) return;

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user.email?.toLowerCase() !== userData.email?.toLowerCase()) {
        await signOut(auth);
        toast({
          variant: 'destructive',
          title: 'Conta do Google Incorreta',
          description: `Por favor, faça login com a conta Google associada a este usuário: ${userData.email}`,
        });
        return;
      }
      
      router.push(`/login/confirm?username=${encodeURIComponent(userData.username)}`);

    } catch (error: any) {
        if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
             toast({
                variant: 'destructive',
                title: 'Login com Google Falhou',
                description: 'Não foi possível autenticar com o Google. Tente novamente.',
            });
        }
    } finally {
        setIsLoading(false);
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    if (userData?.authMethod === 'google') {
        await handleGoogleLogin();
        setIsLoading(false);
        return;
    }

    try {
        const authEmail = userData?.email || `${values.username}@community.com`;

        await signInWithEmailAndPassword(auth, authEmail, values.password);
        router.push(`/login/confirm?username=${encodeURIComponent(values.username)}`);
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

  const isGoogleAuth = userData?.authMethod === 'google';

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
                      <Input type="password" placeholder="••••••••" {...field} autoComplete="current-password" disabled={isGoogleAuth} />
                  </FormControl>
                  {isGoogleAuth && (
                    <p className="text-sm text-muted-foreground">Este usuário usa o login do Google.</p>
                  )}
                  <FormMessage />
                  </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full" disabled={isLoading || (debouncedUsername && !userData)}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isGoogleAuth ? 'Continuar com o Google' : 'Entrar'}
            </Button>
            
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
