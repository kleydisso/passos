'use server';
import { db } from '@/lib/firebase/config';
import type { User, Teacher } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';

const usersCollection = collection(db, 'users');

export async function getUsers(): Promise<User[]> {
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getTeachers(): Promise<Teacher[]> {
    const q = query(usersCollection, where('role', '==', 'Professor'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Teacher));
}


export async function addUser(user: Omit<User, 'id'>): Promise<User> {
  // ATENÇÃO: Em uma aplicação real, a senha não deve ser salva aqui.
  // Isso requer Firebase Auth. Por enquanto, a senha será ignorada.
  const { ...userData } = user as any;
  const docRef = await addDoc(usersCollection, userData);
  return { id: docRef.id, ...user };
}

export async function updateUser(id: string, user: Partial<User>): Promise<void> {
  const userDoc = doc(db, 'users', id);
  await updateDoc(userDoc, user);
}

export async function deleteUser(id: string): Promise<void> {
  const userDoc = doc(db, 'users', id);
  await deleteDoc(userDoc);
}

export async function resetUserPassword(id: string, newPass: string): Promise<void> {
    // ATENÇÃO: Isso é apenas uma simulação. A gestão de senhas deve ser feita com Firebase Auth.
    console.log(`Senha do usuário ${id} foi alterada para: ${newPass}`);
    return Promise.resolve();
}
