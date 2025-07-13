'use server';

import { db } from '@/lib/firebase/config';
import type { Class } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where, getCountFromServer } from 'firebase/firestore';

const classesCollection = collection(db, 'classes');
const usersCollection = collection(db, 'users');

async function getStudentCount(classId: string): Promise<number> {
    const q = query(usersCollection, where('classId', '==', classId), where('role', '==', 'Aluno'));
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
}

export async function getClasses(): Promise<Class[]> {
  const snapshot = await getDocs(classesCollection);
  const classes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Class));
  
  // Anexar contagem de alunos a cada turma
  const classesWithStudentCount = await Promise.all(classes.map(async (cls) => {
      const studentCount = await getStudentCount(cls.id);
      return { ...cls, studentCount };
  }));

  return classesWithStudentCount;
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
