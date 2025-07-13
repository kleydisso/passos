'use server';
import { db } from '@/lib/firebase/config';
import type { ChatMessage } from '@/types';
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';

export async function sendMessage(chatId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) {
    const chatCollection = collection(db, 'chats', chatId, 'messages');
    await addDoc(chatCollection, {
        ...message,
        timestamp: serverTimestamp()
    });
}

// A função de escuta (onSnapshot) deve ser implementada no lado do cliente
// Este arquivo é para ações (server-side actions).
export function getChatMessagesQuery(chatId: string) {
    const chatCollection = collection(db, 'chats', chatId, 'messages');
    return query(chatCollection, orderBy('timestamp', 'asc'), limit(50));
}
