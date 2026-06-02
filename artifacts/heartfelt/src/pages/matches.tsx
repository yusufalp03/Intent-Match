import { MobileLayout } from "@/components/layout";
import { useGetConnections } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Matches() {
  const { data: connections, isLoading } = useGetConnections();

  return (
    <MobileLayout>
      <div className="p-6">
        <h1 className="text-3xl font-serif mb-6">Connections</h1>
        
        {isLoading ? (
          <div>Loading...</div>
        ) : !connections?.length ? (
          <div className="text-center text-muted-foreground mt-12">
            No connections yet. Keep discovering!
          </div>
        ) : (
          <div className="space-y-4">
            {connections.map(conn => (
              <Link key={conn.id} href={`/messages/${conn.id}`}>
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer">
                  <Avatar className="h-14 w-14 border border-border">
                    <AvatarImage src={conn.profile.photos[0]} />
                    <AvatarFallback>{conn.profile.displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-medium text-lg">{conn.profile.displayName}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">Tap to chat</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
