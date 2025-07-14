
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
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getUserByUsername, getUserByEmail } from '@/services/auth';
import { signInWithGoogle } from '@/services/google-auth';
import { Separator } from '../ui/separator';


const formSchema = z.object({
  username: z.string().min(1, { message: 'Por favor, insira seu usuário.' }),
  password: z.string().min(1, { message: 'Por favor, insira sua senha.' }),
});

const GoogleIcon = () => (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.657-3.356-11.303-7.962l-6.571,4.819C9.656,39.663,16.318,44,24,44z"></path>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.999,35.982,44,30.451,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
    </svg>
);


export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    // Garante que o usuário seja deslogado ao chegar na página de login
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

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
        const email = await signInWithGoogle();
        if (email) {
            router.push(`/login/confirm?email=${encodeURIComponent(email)}`);
        } else {
            // Caso o usuário feche o pop-up, não mostra erro
            console.log("Login com Google cancelado pelo usuário.");
        }
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Login com Google Falhou',
            description: 'Não foi possível autenticar com o Google. Tente novamente.',
        });
    } finally {
        setIsLoading(false);
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const { username, password } = values;

    try {
        // Lógica de login com usuário e senha
        const user = await getUserByUsername(username);

        if (!user) {
            throw new Error('Usuário ou senha inválidos.');
        }

        if (user.authMethod === 'google') {
            throw new Error('Este usuário deve fazer login com o Google.');
        }
        
        // Trata caso especial do @Reserva
        if (user.username.toLowerCase() === '@reserva') {
            if (password === '120720') {
                 router.push(`/login/confirm?username=${encodeURIComponent(user.username)}`);
                 return;
            } else {
                 throw new Error('Usuário ou senha inválidos.');
            }
        }
        
        if (!user.email) {
             throw new Error('Este usuário não possui um e-mail configurado para login.');
        }

        // Tenta fazer login com e-mail e senha
        await signInWithEmailAndPassword(auth, user.email, password);
        router.push(`/login/confirm?username=${encodeURIComponent(user.username)}`);

    } catch (error: any) {
        let description = 'Verifique suas credenciais e tente novamente.';
        if (error.code === 'auth/invalid-credential') {
            description = 'Usuário ou senha inválidos.';
        } else if (error.message) {
            description = error.message;
        }
        toast({
            variant: 'destructive',
            title: 'Falha no Login',
            description: description,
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
                            <Input
                                type="password"
                                placeholder="••••••••"
                                {...field}
                                autoComplete="current-password"
                            />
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
        <div className="relative my-4">
            <Separator />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-2 text-xs text-muted-foreground">OU</span>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isLoading}>
             {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
             Continuar com Google
        </Button>
      </CardContent>
    </Card>
  );
}
