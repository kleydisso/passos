import { ChatInterface } from "@/components/shared/chat-interface";

export default function StudentChatPage() {
  // Em uma aplicação real, o chatId viria dos dados do aluno logado
  const studentChatId = "dist1_classA"; 
  return (
    <div className="h-[calc(100vh-10rem)]">
      <ChatInterface chatId={studentChatId} />
    </div>
  );
}
