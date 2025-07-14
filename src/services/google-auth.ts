// src/services/google-auth.ts
'use client';

import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

/**
 * Inicia o fluxo de login com o pop-up do Google.
 * @returns O e-mail do usuário em caso de sucesso, ou null em caso de falha ou cancelamento.
 */
export async function signInWithGoogle(): Promise<string | null> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        const result = await signInWithPopup(auth, provider);
        const email = result.user.email;
        if (email) {
            return email;
        } else {
            // Caso raro onde o e-mail não é retornado
            await signOut(auth);
            throw new Error("Não foi possível obter o e-mail da sua conta Google.");
        }
    } catch (error: any) {
        // Ignora erros de pop-up fechado pelo usuário
        if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
            return null;
        }
        // Lança outros erros para serem tratados pelo chamador
        console.error("Erro na autenticação com Google:", error);
        throw error;
    }
}
