import { MobileLayout } from "@/components/layout";
import { useGetProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";

export function ProfileView() {
  const params = useParams();
  const id = Number(params.id);
  const { data: profile, isLoading } = useGetProfile(id, { query: { enabled: !!id, queryKey: getGetProfileQueryKey(id) } });

  if (isLoading || !profile) return <MobileLayout><div className="p-6">Loading...</div></MobileLayout>;

  return (
    <MobileLayout>
      <div className="p-6">
        <h1 className="text-3xl font-serif mb-2">{profile.displayName}</h1>
        <p className="text-muted-foreground">{profile.age} • {profile.location}</p>
        <div className="mt-8 space-y-6">
          <div>
            <h3 className="font-medium text-lg mb-2">About</h3>
            <p className="text-muted-foreground">{profile.bio}</p>
          </div>
          <div>
            <h3 className="font-medium text-lg mb-2">Values</h3>
            <div className="flex gap-2 flex-wrap">
              {profile.values.map(v => (
                <span key={v} className="bg-secondary px-3 py-1 rounded-full text-sm">{v}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
