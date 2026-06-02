import { Link, useLocation } from "wouter";
import { Heart, MessageCircle, User } from "lucide-react";

export function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] w-full bg-background flex justify-center">
      <div className="w-full max-w-[430px] bg-background relative flex flex-col shadow-2xl">
        <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
          {children}
        </main>
        
        <nav className="absolute bottom-0 left-0 right-0 h-16 bg-card border-t border-border flex items-center justify-around px-6 z-50">
          <Link href="/discover" className={`flex flex-col items-center gap-1 transition-colors ${location === '/discover' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Heart size={24} strokeWidth={location === '/discover' ? 2.5 : 2} />
          </Link>
          <Link href="/matches" className={`flex flex-col items-center gap-1 transition-colors ${location.startsWith('/matches') || location.startsWith('/messages') ? 'text-primary' : 'text-muted-foreground'}`}>
            <MessageCircle size={24} strokeWidth={location.startsWith('/matches') || location.startsWith('/messages') ? 2.5 : 2} />
          </Link>
          <Link href="/settings" className={`flex flex-col items-center gap-1 transition-colors ${location === '/settings' ? 'text-primary' : 'text-muted-foreground'}`}>
            <User size={24} strokeWidth={location === '/settings' ? 2.5 : 2} />
          </Link>
        </nav>
      </div>
    </div>
  );
}
