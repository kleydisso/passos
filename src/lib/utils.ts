
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getDashboardLink = (role: string) => {
    switch(role) {
        case 'admin':
        case 'diretor':
        case 'coordenador':
            return '/admin';
        case 'secretario':
            return '/secretary';
        case 'diretora-social':
            return '/social-director';
        case 'professor':
            return '/teacher';
        default:
            return '/';
    }
}
