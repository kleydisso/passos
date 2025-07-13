
'use server';

import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import type { AuthResponse, User } from '@/types';

/**
 * Autentica um usuário.
 * Verifica primeiro um caso especial para 'admin' e depois consulta o Firestore para outros usuários.
 * ATENÇÃO: Apenas o Super-Admin tem verificação de senha.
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

    // Lógica do Firestore para todos os outros usuários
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
    
    // Para login @Community, não verificamos a senha aqui.
    // A verificação de senha só acontece para o admin.
     if (password) {
        // Lógica de verificação de senha para usuários normais (se implementada)
        // Por agora, falha se uma senha for fornecida, exceto para o admin.
        return { success: false, error: 'Login com senha disponível apenas para Super-Admin.' };
     }

    return {
      success: true,
      role: userData.role,
      userId: userDoc.id,
      name: userData.name
    };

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
