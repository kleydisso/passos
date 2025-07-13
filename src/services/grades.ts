'use server';
import { db } from '@/lib/firebase/config';
import type { Student } from '@/types';
import { collection, getDocs, query, where, doc, setDoc, getDoc } from 'firebase/firestore';

// Nota: Esta estrutura é simplificada. Em um app real, as notas podem ser uma subcoleção.
const gradesCollection = collection(db, 'grades');
const usersCollection = collection(db, 'users');

type StudentWithGrade = {
    id: string;
    name: string;
    grade: string | null;
}

export async function getStudentsByClassWithGrades(classId: string, examId: string): Promise<StudentWithGrade[]> {
    const q = query(usersCollection, where('classId', '==', classId), where('role', '==', 'Aluno'));
    const studentsSnapshot = await getDocs(q);
    const students = studentsSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Student));

    const studentsWithGrades: StudentWithGrade[] = [];

    for (const student of students) {
        const gradeDocRef = doc(db, 'grades', `${student.id}_${examId}`);
        const gradeSnap = await getDoc(gradeDocRef);
        
        let grade: string | null = null;
        if (gradeSnap.exists()) {
            grade = gradeSnap.data().grade.toFixed(1);
        }
        
        studentsWithGrades.push({
            id: student.id,
            name: student.name,
            grade: grade,
        });
    }

    return studentsWithGrades;
}


export async function saveStudentGrade(studentId: string, examId: string, grade: number): Promise<void> {
    const gradeId = `${studentId}_${examId}`;
    const gradeDocRef = doc(db, 'grades', gradeId);
    await setDoc(gradeDocRef, { studentId, examId, grade }, { merge: true });
}


// Mock para dados de performance para a análise geral.
// Em um app real, isso seria uma agregação complexa de dados de notas e avaliações.
export async function getPerformanceData(key: string) {
    // Simulação.
    return [
        { name: 'Desempenho Baixo', value: Math.floor(Math.random() * 5), fill: 'hsl(var(--destructive))' },
        { name: 'Recuperação', value: Math.floor(Math.random() * 10), fill: 'hsl(var(--chart-4))' },
        { name: 'Regular', value: Math.floor(Math.random() * 25), fill: 'hsl(var(--chart-2))' },
        { name: 'Bom', value: Math.floor(Math.random() * 15), fill: 'hsl(var(--primary))' },
    ];
}
