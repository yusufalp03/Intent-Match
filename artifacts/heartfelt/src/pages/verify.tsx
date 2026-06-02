import { useState } from "react";
import { useLocation } from "wouter";
import { useSubmitVerification } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

export function Verify() {
  const [, setLocation] = useLocation();
  const submitVerification = useSubmitVerification();
  
  const handlePass = () => {
    submitVerification.mutate({
      data: {
        answers: [{ questionId: "q1", answer: "Yes" }]
      }
    }, {
      onSuccess: () => setLocation("/discover")
    });
  };

  return (
    <div className="min-h-[100dvh] bg-background p-6 flex flex-col max-w-md mx-auto justify-center text-center">
      <h1 className="text-3xl font-serif mb-4">Intent Verification</h1>
      <p className="text-muted-foreground mb-12 text-lg">
        Heartfelt requires all users to pass an intent verification. Are you looking for a serious, long-term commitment?
      </p>
      
      <Button 
        onClick={handlePass} 
        className="w-full h-14 rounded-full"
        disabled={submitVerification.isPending}
      >
        Yes, I am ready
      </Button>
    </div>
  );
}
