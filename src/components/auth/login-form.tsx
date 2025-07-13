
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
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getUserByEmail } from '@/services/auth';


const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um e-mail válido.' }),
  password: z.string(),
});

enum LoginType {
    NONE,
    GMAIL,
    OTHER_EMAIL,
    SUPER_ADMIN
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [loginType, setLoginType] = React.useState<LoginType>(LoginType.NONE);
  const debounceTimeout = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    signOut(auth);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user && user.email) {
           router.push(`/login/confirm?email=${encodeURIComponent(user.email)}`);
        }
    });
    return () => unsubscribe();
  }, [router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const checkUserType = async (email: string) => {
      if (!email || !z.string().email().safeParse(email).success) {
          setLoginType(LoginType.NONE);
          return;
      }
      if (email.toLowerCase() === 'admin@super.com') {
          setLoginType(LoginType.SUPER_ADMIN);
          return;
      }
      try {
          const user = await getUserByEmail(email);
          if (user?.email?.endsWith('@gmail.com')) {
              setLoginType(LoginType.GMAIL);
          } else if (user) {
              setLoginType(LoginType.OTHER_EMAIL);
          } else {
              setLoginType(LoginType.NONE);
          }
      } catch (error) {
          setLoginType(LoginType.NONE);
      }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const email = e.target.value;
      form.setValue('email', email);
      setLoginType(LoginType.NONE);

      if (debounceTimeout.current) {
          clearTimeout(debounceTimeout.current);
      }
      
      debounceTimeout.current = setTimeout(() => {
          checkUserType(email);
      }, 500);
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
        if (!values.password) {
            toast({ variant: 'destructive', title: 'Erro', description: 'Senha é obrigatória.' });
            return;
        }
        await signInWithEmailAndPassword(auth, values.email, values.password);
        // onAuthStateChanged will handle redirection
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Falha no Login',
            description: 'E-mail ou senha inválidos.',
        });
    } finally {
        setIsLoading(false);
    }
  }

  const handleGmailLogin = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
        prompt: 'select_account',
    });
    try {
        await signInWithPopup(auth, provider);
        // onAuthStateChanged will handle redirection
    } catch (error: any) {
        if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
             toast({
                variant: 'destructive',
                title: 'Erro no Login com Google',
                description: 'Ocorreu um erro inesperado. Por favor, tente novamente.',
            });
        }
    } finally {
      setIsLoading(false);
    }
  }
  
  const showPasswordInput = loginType === LoginType.OTHER_EMAIL || loginType === LoginType.SUPER_ADMIN;

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input placeholder="seu.email@exemplo.com" {...field} onChange={handleEmailChange} autoComplete="email"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showPasswordInput && (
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
            
            {loginType === LoginType.GMAIL && (
                <Button onClick={handleGmailLogin} type="button" variant="outline" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.5 173.5 58.2L376.6 128H298c-37.3 0-68.9 28.4-74.8 65.8-17-23.4-44.5-38.2-76.2-38.2-58.5 0-106.3 47.7-106.3 106.3s47.7 106.3 106.3 106.3c30.1 0 56.6-12.6 76.2-32.9 2.5 5.2 5.3 10.2 8.3 15.2-1.6 22.8-2.5 45.7-2.5 69.1 0 2.2 0 4.3.1 6.4 5.9-1.3 11.9-2.3 18-2.3 12.3 0 24.1 1.7 35.4 4.8-10.4-24.8-16.5-52.2-16.5-81.2 0-54.5 22.1-104.2 58.1-139.7 15.1-14.6 33.1-26.3 53.1-34.9v-2.3c0-26.6-10.7-50.8-28.2-68.2z"></path></svg>
                    )}
                    Continuar com Google
                </Button>
            )}

            {(loginType === LoginType.OTHER_EMAIL || loginType === LoginType.SUPER_ADMIN) && (
                 <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Entrar com Senha
                </Button>
            )}

            {loginType === LoginType.NONE && (
                <div className='text-center text-sm text-muted-foreground pt-2'>
                    Digite seu e-mail para continuar.
                </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
