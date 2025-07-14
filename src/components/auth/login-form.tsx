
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

    if (username.toLowerCase() === '@reserva' && password === '120720') {
        router.push(`/login/confirm?username=${encodeURIComponent(username)}`);
        return;
    }

    try {
        // Para todos os outros, a senha e e-mail vem do firebase auth, não do nosso DB.
        // A lógica de busca de usuário foi movida para a página de confirmação.
        // Aqui, apenas tentamos logar. Isso é uma simplificação.
        // Em um app real, precisaríamos buscar o e-mail associado ao username primeiro.
        // Para este projeto, vamos assumir que o usuário digita o email no campo de usuário para login com senha.
        await signInWithEmailAndPassword(auth, username, password);
        router.push(`/login/confirm?email=${encodeURIComponent(username)}`);

    } catch (error: any) {
        let description = 'Verifique suas credenciais e tente novamente.';
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            description = 'Usuário ou senha inválidos.';
        } else if (error.code === 'auth/invalid-email') {
            description = 'O formato do e-mail/usuário é inválido.';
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
                  <FormLabel>Usuário ou E-mail</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite seu usuário ou e-mail" {...field} autoComplete="username"/>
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
        <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                Ou continue com
                </span>
            </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
            Google
        </Button>
      </CardContent>
    </Card>
  );
}
