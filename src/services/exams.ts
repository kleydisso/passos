
'use server';

import { db } from '@/lib/firebase/config';
import type { Exam, Question } from '@/types';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, getDoc, Timestamp } from 'firebase/firestore';

const examsCollection = collection(db, 'exams');

// Helper para garantir que a pontuação exista
const ensurePointsInQuestions = (questions: any[]): Question[] => {
    return questions.map(q => ({
        ...q,
        points: q.points ?? 1, // Garante que `points` exista, com valor padrão de 1 se não for fornecido
    }));
};


export async function getExams(): Promise<Exam[]> {
  const snapshot = await getDocs(examsCollection);
  return snapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          availability: {
              from: (data.availability.from as Timestamp).toDate(),
              to: (data.availability.to as Timestamp).toDate(),
          },
          questions: ensurePointsInQuestions(data.questions),
      } as Exam
  });
}

export async function getExamById(id: string): Promise<Exam | null> {
    const examDoc = doc(db, 'exams', id);
    const snapshot = await getDoc(examDoc);
    if (!snapshot.exists()) {
        return null;
    }
    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        availability: {
            from: (data.availability.from as Timestamp).toDate(),
            to: (data.availability.to as Timestamp).toDate(),
        },
        questions: ensurePointsInQuestions(data.questions),
    } as Exam;
}


export async function addExam(exam: Omit<Exam, 'id' | 'status'>): Promise<Exam> {
  const examWithStatus = { 
      ...exam, 
      status: 'notLaunched',
      questions: ensurePointsInQuestions(exam.questions),
  };
  const docRef = await addDoc(examsCollection, examWithStatus);
  return { id: docRef.id, ...exam, status: 'notLaunched' };
}

export async function updateExam(id: string, exam: Partial<Exam>): Promise<void> {
  const examDoc = doc(db, 'exams', id);
  await updateDoc(examDoc, exam);
}

export async function launchExam(id: string): Promise<void> {
    const examDoc = doc(db, 'exams', id);
    // A lógica de `getStatusInfo` se baseia nas datas se o status não for 'notLaunched'
    await updateDoc(examDoc, { status: 'available' }); 
}

export async function deactivateExam(id: string): Promise<void> {
    const examDoc = doc(db, 'exams', id);
    await updateDoc(examDoc, { status: 'unavailable' }); 
}

export async function deleteExam(id: string): Promise<void> {
  const examDoc = doc(db, 'exams', id);
  await deleteDoc(examDoc);
}
