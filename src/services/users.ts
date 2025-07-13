
'use server';
import { db, auth as adminAuth } from '@/lib/firebase/config';
import type { User, Teacher } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where, getDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';


const usersCollection = collection(db, 'users');

export async function getUsers(): Promise<User[]> {
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getUserById(id: string): Promise<User | null> {
    if (id === 'super-admin-id') {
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

    const userDocRef = doc(db, 'users', id);
    const userSnap = await getDoc(userDocRef);

    if (userSnap.exists()) {
        return { id: userSnap.id, ...userSnap.data() } as User;
    }
    
    return null;
}

export async function getTeachers(): Promise<Teacher[]> {
    const q = query(usersCollection, where('role', '==', 'Professor'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Teacher));
}


export async function addUser(user: Omit<User, 'id'>, password?: string): Promise<User> {
  // If the user's email is not a gmail account, a password is required.
  // We create a user in Firebase Auth.
  if (password && user.email && !user.email.endsWith('@gmail.com')) {
    try {
      const userCredential = await createUserWithEmailAndPassword(adminAuth, user.email, password);
      console.log('Firebase Auth user created:', userCredential.user.uid);
      // Opcional: você pode querer salvar o UID do Auth no seu documento do Firestore
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
          throw new Error('Este e-mail já está cadastrado no sistema de autenticação.');
      }
      console.error("Error creating user in Firebase Auth:", error);
      throw new Error('Não foi possível criar o usuário no sistema de autenticação.');
    }
  } else if (!password && user.email && !user.email.endsWith('@gmail.com')) {
      throw new Error('A senha é obrigatória para usuários que não são do Google.');
  }

  // Then, we create the user document in Firestore.
  const docRef = await addDoc(usersCollection, user);
  return { id: docRef.id, ...user };
}

export async function updateUser(id: string, user: Partial<User>): Promise<void> {
  // Para simulação, o super-admin não está no DB, então tratamos como um caso especial.
  if (id === 'super-admin-id') {
      console.log(`(Simulação) Nome do Super-Admin atualizado para: ${user.name}`);
      return Promise.resolve();
  }
  const userDoc = doc(db, 'users', id);
  await updateDoc(userDoc, user);
}

export async function deleteUser(id: string): Promise<void> {
  // Aqui, idealmente, você também deletaria o usuário do Firebase Auth.
  // Ex: admin.auth().deleteUser(authUid);
  const userDoc = doc(db, 'users', id);
  await deleteDoc(userDoc);
}

export async function resetUserPassword(id: string, newPass: string): Promise<void> {
    // ATENÇÃO: Isso é apenas uma simulação. A gestão de senhas deve ser feita com Firebase Auth
    // usando o Admin SDK em um ambiente de backend seguro, ou usando a função `updatePassword` no cliente.
    console.log(`(Simulação) Senha do usuário ${id} foi alterada para: ${newPass}`);
    return Promise.resolve();
}

export async function updateUserPassword(userId: string, currentPass: string, newPass: string): Promise<void> {
    // ATENÇÃO: Esta é uma simulação para fins de demonstração.
    // Em um ambiente real, esta função deve usar Firebase Auth para reautenticar o usuário
    // com a senha atual antes de permitir a alteração.

    // Simulação para o Super-Admin
    if (userId === 'super-admin-id') {
        if (currentPass === 'admin123') {
            console.log(`(Simulação) Senha do Super-Admin foi alterada para: ${newPass}`);
            // Em uma aplicação real, você atualizaria a senha do usuário no Firebase Auth
            // e talvez atualizaria um valor em um documento de usuário para invalidar sessões antigas.
            return Promise.resolve();
        } else {
            throw new Error("A senha atual do Super-Admin está incorreta.");
        }
    }
    
    // Simulação para outros usuários (ignora a verificação da senha atual)
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
        throw new Error("Usuário não encontrado.");
    }
    
    console.log(`(Simulação) Senha do usuário ${userId} foi alterada para: ${newPass}`);
    // Aqui você chamaria a função de atualização de senha do Firebase Auth.
    return Promise.resolve();
}
