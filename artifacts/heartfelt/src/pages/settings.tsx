import { MobileLayout } from "@/components/layout";
import { useGetMyProfile, useUpsertMyProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useClerk } from "@clerk/react";
import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";

export function Settings() {
  const { data: profile, isLoading } = useGetMyProfile();
  const upsertProfile = useUpsertMyProfile();
  const { signOut } = useClerk();
  
  const [formData, setFormData] = useState({
    displayName: "",
    bio: "",
    age: 25,
    gender: "Unspecified",
    values: [] as string[],
    lifeGoals: [] as string[],
    dealbreakers: [] as string[],
    relationshipTimeline: "",
    photos: [] as string[],
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName,
        bio: profile.bio,
        age: profile.age,
        gender: profile.gender,
        values: profile.values,
        lifeGoals: profile.lifeGoals,
        dealbreakers: profile.dealbreakers,
        relationshipTimeline: profile.relationshipTimeline,
        photos: profile.photos,
      });
    }
  }, [profile]);

  const handleSave = () => {
    upsertProfile.mutate({ data: formData });
  };

  if (isLoading) return <MobileLayout><div className="p-6">Loading...</div></MobileLayout>;

  return (
    <MobileLayout>
      <div className="p-6 space-y-8">
        <h1 className="text-3xl font-serif">Settings</h1>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Display Name</label>
            <Input value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Bio</label>
            <Textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="min-h-[100px]" />
          </div>

          <Button onClick={handleSave} className="w-full rounded-full" disabled={upsertProfile.isPending}>
            Save Changes
          </Button>
        </div>

        <div className="pt-8 border-t border-border">
          <Button variant="destructive" className="w-full rounded-full" onClick={() => signOut()}>
            <LogOut className="mr-2" size={18} /> Sign Out
          </Button>
        </div>
      </div>
    </MobileLayout>
  );
}
