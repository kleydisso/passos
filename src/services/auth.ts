
'use server';

import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import type { AuthResponse, User } from '@/types';

/**
 * Autentica um usuário.
 * Verifica primeiro um caso especial para 'admin' e depois consulta o Firestore para outros usuários.
 * @param username O nome de usuário.
 * @param password A senha.
 * @returns Um objeto com o status de sucesso e o cargo do usuário ou uma mensagem de erro.
 */
export async function login(username: string, password?: string): Promise<AuthResponse> {
  try {
    // Caso especial para o Super-Administrador com senha fixa
    if (username === 'admin') {
      if (password === 'admin123') {
        return {
          success: true,
          role: 'Super-Administrador',
          userId: 'super-admin-id',
          name: 'Super Administrador'
        };
      } else {
        return { success: false, error: 'Senha incorreta para o Super-Administrador.' };
      }
    }
    
    // Para todos os outros usuários, se a senha for fornecida, ela deve ser validada.
    // Como não há sistema de senha, qualquer tentativa com senha é inválida.
    // Se a senha estiver vazia, também é inválido, pois apenas o Google/@Community deve permitir login sem senha.
    if (!password) {
        return { success: false, error: 'Senha inválida ou não fornecida. Use o método de login apropriado.' };
    }

    // A lógica abaixo nunca deve ser alcançada com a verificação acima, mas é mantida por segurança.
    const usersRef = collection(db, 'users');
    const q = query(
      usersRef,
      where('username', '==', username),
      where('status', '==', 'active'),
      limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { success: false, error: 'Usuário não encontrado ou inativo.' };
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    // Lógica futura de verificação de senha (se aplicável) iria aqui.
    // Por agora, bloqueamos o login com senha para não-admins.
    return { success: false, error: 'Login com senha disponível apenas para Super-Admin.' };

  } catch (error) {
    console.error("Erro de autenticação no Firestore:", error);
    return { success: false, error: 'Ocorreu um erro no servidor.' };
  }
}

/**
 * Busca um usuário pelo nome de usuário para o fluxo de confirmação.
 * @param username O nome de usuário.
 * @returns Os dados do usuário ou null se não encontrado.
 */
export async function getUserByUsername(username: string): Promise<User | null> {
    try {
        const usersRef = collection(db, 'users');
        const q = query(
            usersRef,
            where('username', '==', username),
            where('status', '==', 'active'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        return { id: userDoc.id, ...userDoc.data() } as User;
    } catch (error) {
        console.error("Erro ao buscar usuário pelo username:", error);
        return null;
    }
}

/**
 * Busca um usuário pelo e-mail para o fluxo de confirmação.
 * @param email O e-mail do usuário.
 * @returns Os dados do usuário ou null se não encontrado.
 */
export async function getUserByEmail(email: string): Promise<User | null> {
    try {
        const usersRef = collection(db, 'users');
        const q = query(
            usersRef,
            where('email', '==', email),
            where('status', '==', 'active'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        return { id: userDoc.id, ...userDoc.data() } as User;
    } catch (error) {
        console.error("Erro ao buscar usuário pelo e-mail:", error);
        return null;
    }
}
