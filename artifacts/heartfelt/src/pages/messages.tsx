import { MobileLayout } from "@/components/layout";
import { useGetMessages, useSendMessage, getGetMessagesQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Send } from "lucide-react";

export function Messages() {
  const params = useParams();
  const connectionId = Number(params.connectionId);
  const { data: messages } = useGetMessages(connectionId, { query: { enabled: !!connectionId, queryKey: getGetMessagesQueryKey(connectionId) } });
  const sendMessage = useSendMessage();
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!content.trim()) return;
    sendMessage.mutate({
      connectionId,
      data: { content }
    }, {
      onSuccess: () => {
        setContent("");
        queryClient.invalidateQueries({ queryKey: getGetMessagesQueryKey(connectionId) });
      }
    });
  };

  return (
    <MobileLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        <header className="h-16 flex items-center px-4 border-b border-border bg-background sticky top-0 z-10">
          <Link href="/matches">
            <Button variant="ghost" size="icon" className="mr-2 rounded-full">
              <ChevronLeft />
            </Button>
          </Link>
          <h2 className="font-serif text-lg font-medium">Chat</h2>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
          {messages?.map(msg => (
            <div key={msg.id} className={`flex ${msg.senderClerkUserId === "me" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${msg.senderClerkUserId === "me" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted text-foreground rounded-tl-sm"}`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-background border-t border-border flex gap-2">
          <Input 
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Type a message..."
            className="rounded-full h-12"
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <Button size="icon" className="rounded-full h-12 w-12 shrink-0" onClick={handleSend} disabled={!content.trim() || sendMessage.isPending}>
            <Send size={18} />
          </Button>
        </div>
      </div>
    </MobileLayout>
  );
}
