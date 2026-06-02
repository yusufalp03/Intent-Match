import { useState } from "react";
import { useLocation } from "wouter";
import { useUpsertMyProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Onboarding() {
  const [, setLocation] = useLocation();
  const upsertProfile = useUpsertMyProfile();
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: "",
    age: 25,
    gender: "",
    bio: "",
    location: "",
    photos: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80"],
    values: ["Honesty", "Growth"],
    lifeGoals: ["Family", "Career"],
    dealbreakers: ["Smoking"],
    relationshipTimeline: "Ready now"
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      upsertProfile.mutate(
        { data: formData },
        { onSuccess: () => setLocation("/verify") }
      );
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background p-6 flex flex-col max-w-md mx-auto">
      <h1 className="text-3xl font-serif mb-8 mt-12">Create Profile</h1>
      
      {step === 1 && (
        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <Label>Your Name</Label>
            <Input 
              value={formData.displayName} 
              onChange={e => setFormData({...formData, displayName: e.target.value})} 
              placeholder="How should we call you?"
              className="h-12"
            />
          </div>
          <div className="space-y-2">
            <Label>Age</Label>
            <Input 
              type="number"
              value={formData.age} 
              onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
              className="h-12"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea 
              value={formData.bio} 
              onChange={e => setFormData({...formData, bio: e.target.value})} 
              placeholder="Share your story..."
              className="min-h-[150px]"
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <Label>Relationship Timeline</Label>
            <Input 
              value={formData.relationshipTimeline} 
              onChange={e => setFormData({...formData, relationshipTimeline: e.target.value})} 
              className="h-12"
            />
          </div>
          <p className="text-muted-foreground text-sm">We'll use these details to verify your intent in the next step.</p>
        </div>
      )}

      <Button 
        onClick={handleNext} 
        className="w-full h-14 rounded-full mt-auto mb-8"
        disabled={upsertProfile.isPending}
      >
        {step === 3 ? "Complete Profile" : "Next"}
      </Button>
    </div>
  );
}
