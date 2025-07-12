
'use client';

import { ChatInterface } from "@/components/shared/chat-interface";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function TeacherChatPage() {
  return (
    <div className="space-y-6 h-full">
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
             <div className="flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-primary" />
                Chat da Turma
             </div>
             <div className="w-full max-w-xs">
              <Select defaultValue="turma-3a">
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma turma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="turma-3a">Turma 3º A</SelectItem>
                  <SelectItem value="turma-3b">Turma 3º B</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardTitle>
          <CardDescription>Comunicação em tempo real com os alunos da turma selecionada.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <ChatInterface />
        </CardContent>
      </Card>
    </div>
  );
}
