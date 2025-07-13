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
