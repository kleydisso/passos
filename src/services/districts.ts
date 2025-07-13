'use server';

import { db } from '@/lib/firebase/config';
import type { District } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const districtsCollection = collection(db, 'districts');

export async function getDistricts(): Promise<District[]> {
  const snapshot = await getDocs(districtsCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as District));
}

export async function addDistrict(district: Omit<District, 'id'>): Promise<District> {
  const docRef = await addDoc(districtsCollection, district);
  return { id: docRef.id, ...district };
}

export async function updateDistrict(id: string, district: Partial<District>): Promise<void> {
  const districtDoc = doc(db, 'districts', id);
  await updateDoc(districtDoc, district);
}

export async function deleteDistrict(id: string): Promise<void> {
  const districtDoc = doc(db, 'districts', id);
  await deleteDoc(districtDoc);
}
