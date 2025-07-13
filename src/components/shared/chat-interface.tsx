'use client';
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageSquare, Loader2 } from "lucide-react";
import type { ChatMessage, User } from '@/types';
import { sendMessage } from '@/services/chat';
import { db } from '@/lib/firebase/config';
import { collection, query, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { getUserById } from '@/services/users';

interface ChatInterfaceProps {
    chatId: string;
}

function getChatMessagesQuery(chatId: string) {
    const chatCollection = collection(db, 'chats', chatId, 'messages');
    return query(chatCollection, orderBy('timestamp', 'asc'), limit(50));
}

export function ChatInterface({ chatId }: ChatInterfaceProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => {
    async function fetchUser() {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        try {
          const userData = await getUserById(storedUserId);
          setCurrentUser(userData);
        } catch (error) {
          console.error("Failed to fetch user for chat:", error);
        }
      }
    }
    fetchUser();
  }, []);

  React.useEffect(() => {
    if (!chatId) return;

    setIsLoading(true);
    const q = getChatMessagesQuery(chatId);

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedMessages: ChatMessage[] = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            fetchedMessages.push({ 
                ...data, 
                id: doc.id,
                timestamp: data.timestamp
            } as ChatMessage);
        });
        setMessages(fetchedMessages);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching chat messages: ", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [chatId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !chatId || !currentUser) return;

    const messageData = {
        userId: currentUser.id,
        user: currentUser.name,
        text: newMessage,
        isTeacher: currentUser.role === 'Professor',
        avatar: "https://placehold.co/100x100.png"
    };
    
    setNewMessage('');
    await sendMessage(chatId, messageData);
  }
  
  React.useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages])

  const isMyMessage = (msg: ChatMessage) => msg.userId === currentUser?.id;
  
  if (!currentUser) {
    return (
      <Card className="shadow-sm h-full flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Carregando dados do usuário...</p>
      </Card>
    )
  }

  return (
    <Card className="shadow-sm h-full flex flex-col">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-primary" />
                Chat da Turma
            </CardTitle>
            <CardDescription>Comunicação em tempo real com sua turma e professor.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4">
            <ScrollArea className="flex-grow h-[400px] pr-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="text-center text-muted-foreground p-8">
                            Nenhuma mensagem ainda. Inicie a conversa!
                        </div>
                    ) : messages.map((msg) => (
                        <div key={msg.id} className={`flex items-start gap-3 ${isMyMessage(msg) ? 'justify-end' : ''}`}>
                            {!isMyMessage(msg) && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={msg.avatar} data-ai-hint="person" />
                                    <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                                </Avatar>
                            )}
                            <div className={`rounded-lg px-3 py-2 max-w-xs ${isMyMessage(msg) ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <p className="text-sm font-semibold mb-1">{msg.user}</p>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                            {isMyMessage(msg) && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={"https://placehold.co/100x100.png"} data-ai-hint="person" />
                                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2">
                <Input 
                    type="text" 
                    placeholder="Digite uma mensagem..." 
                    className="flex-1" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                />
                <Button type="submit" size="icon" className="flex-shrink-0">
                    <Send className="h-4 w-4" />
                </Button>
            </form>
        </CardContent>
    </Card>
  );
}
