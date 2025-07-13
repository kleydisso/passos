
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getDashboardLink = (role: string) => {
    switch(role) {
        case 'super-administrador':
            return '/admin';
        case 'diretor':
        case 'coordenador':
            return '/director';
        case 'secretário':
            return '/secretary';
        case 'diretora-social':
            return '/social-director';
        case 'professor':
            return '/teacher';
        case 'aluno':
            return '/student';
        default:
            return '/student'; // Fallback para um painel padrão
    }
}
