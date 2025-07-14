
'use server';

import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import type { User } from '@/types';

export type UserWithAuthMethod = User & { authMethod?: 'google' | 'password' };

/**
 * Busca um usuário pelo nome de usuário para o fluxo de confirmação.
 * @param username O nome de usuário.
 * @returns Os dados do usuário com o método de autenticação, ou null se não encontrado.
 */
export async function getUserByUsername(username: string): Promise<UserWithAuthMethod | null> {
    try {
        // Caso especial para o Super-Admin que não está no DB
        if (username.toLowerCase() === 'admin') {
            return {
                id: 'super-admin-id',
                name: 'Super Administrador',
                username: 'admin',
                email: 'admin@super.com',
                role: 'Super-Administrador',
                district: [],
                status: 'active',
                authMethod: 'password'
            };
        }

        const usersRef = collection(db, 'users');
        const q = query(
            usersRef,
            where('username', '==', username),
            where('status', '==', 'active'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.log(`Nenhum usuário ativo encontrado com o username: ${username}`);
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        const userData = { id: userDoc.id, ...userDoc.data() } as User;
        
        // Determina o método de autenticação
        const authMethod = userData.email?.endsWith('@gmail.com') ? 'google' : 'password';

        return { ...userData, authMethod };
    } catch (error) {
        console.error("Erro ao buscar usuário pelo username:", error);
        throw new Error("Ocorreu um erro ao verificar o usuário.");
    }
}


/**
 * Busca um usuário pelo e-mail para o fluxo de confirmação.
 * @param email O e-mail do usuário.
 * @returns Os dados do usuário ou null se não encontrado.
 */
export async function getUserByEmail(email: string): Promise<User | null> {
    try {
        // Caso especial para o Super-Admin
        if (email === 'admin@super.com') {
            return {
                id: 'super-admin-id',
                name: 'Super Administrador',
                username: 'admin',
                email: 'admin@super.com',
                role: 'Super-Administrador',
                district: [],
                status: 'active'
            };
        }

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
