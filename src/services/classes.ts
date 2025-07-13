'use server';

import { db } from '@/lib/firebase/config';
import type { Class } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';

const classesCollection = collection(db, 'classes');

export async function getClasses(): Promise<Class[]> {
  const snapshot = await getDocs(classesCollection);
  const classes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Class));
  
  // Opcional: Adicionar contagem de alunos
  for (const cls of classes) {
      const students = await getStudentsByClass(cls.id);
      cls.studentCount = students.length;
  }
  return classes;
}


export async function getClassesByDistrict(districtId: string): Promise<Class[]> {
    const q = query(classesCollection, where('districtId', '==', districtId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Class));
}


export async function addClass(cls: Omit<Class, 'id'>): Promise<Class> {
  const docRef = await addDoc(classesCollection, cls);
  return { id: docRef.id, ...cls };
}

export async function updateClass(id: string, cls: Partial<Class>): Promise<void> {
  const classDoc = doc(db, 'classes', id);
  await updateDoc(classDoc, cls);
}

export async function deleteClass(id: string): Promise<void> {
  const classDoc = doc(db, 'classes', id);
  await deleteDoc(classDoc);
}

// Dependência de users.ts
import { getDocs as getUsersDocs, query as userQuery, where as userWhere, collection as userCollection } from 'firebase/firestore';

async function getStudentsByClass(classId: string) {
    const q = userQuery(userCollection(db, 'users'), where('classId', '==', classId), where('role', '==', 'Aluno'));
    const snapshot = await getUsersDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
