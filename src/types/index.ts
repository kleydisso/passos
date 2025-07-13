export type District = {
  id: string;
  name: string;
  teamCode: string;
};

export type Teacher = {
  id: string;
  name: string;
};

export type Class = {
  id: string;
  name: string;
  districtId: string;
  teacherId: string;
  studentCount?: number; // pode ser calculado
};

export type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  teacher: string; // nome do professor
  students?: number; // pode ser calculado
  status: 'active' | 'draft';
};

export type Category = {
    id: string;
    name: string;
}

export type User = {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: string;
  district: string[]; // Pode ser um ou mais IDs de distrito
  classId?: string;
  status: 'active' | 'inactive';
};

export type Alternative = {
  text: string;
};

export type Question = {
  id: string;
  questionText: string;
  points: number;
  alternatives: Alternative[];
  correctAnswer: string; // index da alternativa correta
};

export type Exam = {
    id: string;
    title: string;
    targetClasses: string[]; // array de classIds
    availability: {
        from: Date;
        to: Date;
    };
    duration: number; // em minutos
    questions: Question[];
    status: 'active' | 'unavailable' | 'notLaunched';
};

export type StudentGrade = {
  id: string; // composite key like studentId-examId
  studentId: string;
  studentName: string;
  examId: string;
  grade: number;
};


export type Student = {
  id: string;
  name: string;
  avatar?: string;
  classId: string;
};

export type ChatMessage = {
  id: string;
  user: string;
  userId: string;
  text: string;
  isTeacher: boolean;
  avatar: string;
  timestamp: any; // Firestore Timestamp
};

export type AuthResponse = {
  success: boolean;
  role?: string;
  userId?: string;
  name?: string;
  error?: string;
}
