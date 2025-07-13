'use server';

import { db } from '@/lib/firebase/config';
import type { Course, Category } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const coursesCollection = collection(db, 'courses');
const categoriesCollection = collection(db, 'categories');

// --- Courses ---
export async function getCourses(): Promise<Course[]> {
  const snapshot = await getDocs(coursesCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
}

export async function addCourse(course: Omit<Course, 'id'>): Promise<Course> {
  const docRef = await addDoc(coursesCollection, course);
  return { id: docRef.id, ...course };
}

export async function updateCourse(id: string, course: Partial<Course>): Promise<void> {
  const courseDoc = doc(db, 'courses', id);
  await updateDoc(courseDoc, course);
}

export async function deleteCourse(id: string): Promise<void> {
  const courseDoc = doc(db, 'courses', id);
  await deleteDoc(courseDoc);
}

// --- Categories ---
export async function getCategories(): Promise<Category[]> {
  const snapshot = await getDocs(categoriesCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Category));
}

export async function addCategory(category: Omit<Category, 'id'>): Promise<Category> {
  const docRef = await addDoc(categoriesCollection, { name: category.name });
  return { id: docRef.id, ...category };
}

export async function deleteCategory(id: string): Promise<void> {
  const categoryDoc = doc(db, 'categories', id);
  await deleteDoc(categoryDoc);
}
