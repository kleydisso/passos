'use client';
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const initialMessages = [
    { user: 'Professor', text: 'Bom dia a todos! Vamos começar a discutir o capítulo 5.', isTeacher: true, avatar: "https://placehold.co/100x100.png" },
    { user: 'Você', text: 'Bom dia, professor!', isMe: true, avatar: "https://placehold.co/100x100.png" },
    { user: 'Ana', text: 'Eu tenho uma pergunta sobre a última tarefa.', isTeacher: false, avatar: "https://placehold.co/100x100.png" },
];

export function ChatInterface() {
  const [messages, setMessages] = React.useState(initialMessages);
  const [newMessage, setNewMessage] = React.useState('');
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const messageToAdd = {
        user: 'Você',
        text: newMessage,
        isMe: true,
        isTeacher: false,
        avatar: "https://placehold.co/100x100.png"
    };

    setMessages(prev => [...prev, messageToAdd]);
    setNewMessage('');
  }
  
  React.useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages])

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
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.isMe ? 'justify-end' : ''}`}>
                            {!msg.isMe && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={msg.avatar} data-ai-hint="person" />
                                    <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                                </Avatar>
                            )}
                            <div className={`rounded-lg px-3 py-2 max-w-xs ${msg.isMe ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm font-semibold">{msg.user}</p>
                                    {msg.isTeacher && <Badge variant="secondary">Professor</Badge>}
                                </div>
                                <p className="text-sm">{msg.text}</p>
                            </div>
                            {msg.isMe && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={msg.avatar} data-ai-hint="person" />
                                    <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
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