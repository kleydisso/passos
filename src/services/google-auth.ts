
'use client';

import { GoogleAuthProvider, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import type { User } from "@/types";
import { getUserByEmail } from "./auth";

/**
 * Inicia o fluxo de login com o redirecionamento para a página do Google.
 * @throws Uma exceção com uma mensagem de erro detalhada em caso de falha.
 */
export async function signInWithGoogle(): Promise<void> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        await signInWithRedirect(auth, provider);
    } catch (error: any) {
        console.error("Erro ao iniciar signInWithRedirect:", error);
        throw new Error(`Ocorreu um erro ao tentar redirecionar para o Google. Código: ${error.code}`);
    }
}

/**
 * Processa o resultado do redirecionamento do login do Google.
 * @returns O e-mail do usuário se o login foi bem-sucedido, caso contrário null.
 */
export async function handleGoogleRedirectResult(): Promise<string | null> {
    try {
        const result = await getRedirectResult(auth);
        if (result && result.user && result.user.email) {
            return result.user.email;
        }
        return null;
    } catch (error: any) {
        console.error("Erro ao obter resultado do redirecionamento do Google:", error);
        // Retornar null em vez de lançar erro para não quebrar a UI em recargas normais
        return null; 
    }
}
