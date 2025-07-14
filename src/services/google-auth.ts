
'use client';

import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

/**
 * Inicia o fluxo de login com o pop-up do Google.
 * @returns O e-mail do usuário em caso de sucesso.
 * @throws Uma exceção com uma mensagem de erro detalhada em caso de falha.
 */
export async function signInWithGoogle(): Promise<string> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        const result = await signInWithPopup(auth, provider);
        
        if (result.user && result.user.email) {
            return result.user.email;
        } else {
            // Este é um caso raro, mas seguro de tratar.
            await signOut(auth); // Garante que não haja estado de login parcial.
            throw new Error("O Google não forneceu um e-mail para esta conta.");
        }
    } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
            throw new Error("O pop-up de login foi fechado antes da conclusão.");
        } else if (error.code === 'auth/popup-blocked') {
            throw new Error("O pop-up do Google foi bloqueado pelo seu navegador.");
        } else {
            // Outros erros de autenticação ou de rede.
            console.error("Erro detalhado do Firebase Auth:", error);
            throw new Error(`Ocorreu um erro durante a autenticação com o Google. Código: ${error.code}`);
        }
    }
}
