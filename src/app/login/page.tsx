
'use client';

import * as React from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { GraduationCap } from 'lucide-react';

function TermsAndPrivacyText() {
    const [isClient, setIsClient] = React.useState(false);

    React.useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return null; // Não renderiza nada no servidor
    }

    return (
        <p className="px-8 text-center text-sm text-muted-foreground">
          Ao clicar em continuar, você concorda com nossos{' '}
          <a
            href="/terms"
            className="underline underline-offset-4 hover:text-primary"
          >
            Termos de Serviço
          </a>{' '}
          e{' '}
          <a
            href="/privacy"
            className="underline underline-offset-4 hover:text-primary"
          >
            Política de Privacidade
          </a>
          .
        </p>
    );
}


export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <GraduationCap className="h-8 w-8" />
            </div>
            <h1 className="font-headline text-3xl font-bold text-primary">Primeiros Passos</h1>
            <p className="text-muted-foreground">Bem-vindo(a) de volta! Faça login na sua conta.</p>
        </div>
        <LoginForm />
        <TermsAndPrivacyText />
      </div>
    </div>
  );
}
