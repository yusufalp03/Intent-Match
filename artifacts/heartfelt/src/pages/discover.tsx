import { MobileLayout } from "@/components/layout";
import { useGetMatches, useSendLike } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { X, Heart } from "lucide-react";
import { useState } from "react";

export function Discover() {
  const { data: matches, isLoading } = useGetMatches();
  const sendLike = useSendLike();
  const [currentIndex, setCurrentIndex] = useState(0);

  if (isLoading) return <MobileLayout><div className="p-6">Loading matches...</div></MobileLayout>;
  
  const currentMatch = matches?.[currentIndex];

  const handleAction = (action: 'like' | 'pass') => {
    if (!currentMatch) return;
    sendLike.mutate({
      data: { targetProfileId: currentMatch.profile.id, action }
    }, {
      onSuccess: () => setCurrentIndex(prev => prev + 1)
    });
  };

  return (
    <MobileLayout>
      <div className="p-4 h-full flex flex-col">
        {!currentMatch ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <h2 className="text-2xl font-serif text-foreground">That's everyone</h2>
            <p className="text-muted-foreground">Check back later for more curated connections.</p>
          </div>
        ) : (
          <div className="flex-1 relative flex flex-col">
            <div className="flex-1 rounded-3xl overflow-hidden relative shadow-lg bg-card">
              <img 
                src={currentMatch.profile.photos[0] || "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80"} 
                className="w-full h-[60vh] object-cover" 
                alt="Profile"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white pt-24">
                <h2 className="text-3xl font-serif font-bold">{currentMatch.profile.displayName}, {currentMatch.profile.age}</h2>
                <p className="opacity-90 mt-1">{currentMatch.profile.location}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {currentMatch.sharedValues.map(v => (
                    <span key={v} className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-medium">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center gap-6 mt-8 mb-4">
              <Button 
                variant="outline" 
                size="icon" 
                className="w-16 h-16 rounded-full border-2 border-muted hover:bg-muted text-muted-foreground hover:text-foreground shadow-sm"
                onClick={() => handleAction('pass')}
                disabled={sendLike.isPending}
              >
                <X size={28} />
              </Button>
              <Button 
                size="icon" 
                className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
                onClick={() => handleAction('like')}
                disabled={sendLike.isPending}
              >
                <Heart size={28} fill="currentColor" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
