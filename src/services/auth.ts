
'use server';

import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import type { AuthResponse } from '@/types';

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
    
    // ATENÇÃO: Verificação de senha não está sendo feita para usuários do Firestore.
    // Em um app real, você compararia a senha com um hash armazenado.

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
