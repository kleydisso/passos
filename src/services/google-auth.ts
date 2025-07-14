
'use client';

import { GoogleAuthProvider, signInWithRedirect } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

/**
 * Inicia o fluxo de login com o redirecionamento para a página do Google.
 * @throws Uma exceção com uma mensagem de erro detalhada em caso de falha.
 */
export async function signInWithGoogle(): Promise<void> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        await signInWithRedirect(auth, provider);
        // Não há retorno aqui. O resultado é pego na página de destino.
    } catch (error: any) {
        console.error("Erro detalhado do Firebase Auth:", error);
        throw new Error(`Ocorreu um erro ao tentar redirecionar para o Google. Código: ${error.code}`);
    }
}
