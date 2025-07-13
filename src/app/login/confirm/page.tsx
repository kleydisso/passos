
// src/app/login/confirm/page.tsx
'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, User, Briefcase, School, GraduationCap, Building } from 'lucide-react';
import { getUserByUsername, getUserByEmail } from '@/services/auth';
import type { User as UserType } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { getDashboardLink } from '@/lib/utils';
import { getDistrictById } from '@/services/districts';
import { auth } from '@/lib/firebase/config';
import { signOut } from 'firebase/auth';

function UserInfoLine({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: string }) {
    if (!value) return null;
    return (
        <div className="flex items-center text-sm">
            <Icon className="h-4 w-4 mr-3 text-muted-foreground" />
            <span className="font-medium text-muted-foreground">{label}:</span>
            <span className="ml-2 text-foreground">{value}</span>
        </div>
    );
}

export default function ConfirmLoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [user, setUser] = React.useState<UserType | null>(null);
    const [districtName, setDistrictName] = React.useState<string | undefined>(undefined);
    const [isLoading, setIsLoading] = React.useState(true);
    const username = searchParams.get('username');
    const email = searchParams.get('email');

    React.useEffect(() => {
        if (!username && !email) {
            router.push('/login');
            return;
        }

        async function fetchUserData() {
            try {
                let userData = null;
                if (username) {
                    userData = await getUserByUsername(username);
                } else if (email) {
                    userData = await getUserByEmail(email);
                }

                if (userData) {
                    setUser(userData);
                    if (userData.district && userData.district.length > 0) {
                       const districtData = await getDistrictById(userData.district[0]);
                       setDistrictName(districtData?.name);
                    }
                } else {
                    toast({
                        variant: 'destructive',
                        title: 'Usuário não encontrado',
                        description: 'Não foi possível encontrar um usuário com essas credenciais.',
                    });
                    signOut(auth); // Desloga se não encontrar usuário no DB
                    router.push('/login');
                }
            } catch (error) {
                toast({
                    variant: 'destructive',
                    title: 'Erro',
                    description: 'Ocorreu um erro ao buscar os dados do usuário.',
                });
                signOut(auth);
                router.push('/login');
            } finally {
                setIsLoading(false);
            }
        }

        fetchUserData();
    }, [username, email, router, toast]);

    const handleConfirm = () => {
        if (user) {
            if (typeof window !== 'undefined') {
                localStorage.setItem('userId', user.id);
            }
            const dashboardLink = getDashboardLink(user.role.toLowerCase().replace(' ', '-'));
            router.push(dashboardLink);
        }
    };

    const handleCancel = () => {
        signOut(auth);
        router.push('/login');
    };

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
             <Card className="w-full max-w-md shadow-lg">
                <CardHeader>
                    <CardTitle className="text-center text-2xl">Este é você?</CardTitle>
                    <CardDescription className="text-center">Confirme seus dados para continuar para a plataforma.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-32">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : user ? (
                        <div className="space-y-3 rounded-lg border p-4">
                            <UserInfoLine icon={User} label="Nome" value={user.name} />
                            <UserInfoLine icon={Briefcase} label="Cargo" value={user.role} />
                            {user.role !== 'Super-Administrador' && <UserInfoLine icon={Building} label="Distrito" value={districtName} />}
                            {user.classId && <UserInfoLine icon={School} label="Turma" value={user.classId} />}
                        </div>
                    ) : (
                         <div className="text-center text-muted-foreground p-8">
                            Não foi possível carregar os dados do usuário.
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                    <Button className="w-full" onClick={handleConfirm} disabled={isLoading || !user}>
                        Confirmar e Entrar
                    </Button>
                     <Button variant="ghost" className="w-full" onClick={handleCancel} disabled={isLoading}>
                        Não, voltar para o login
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
