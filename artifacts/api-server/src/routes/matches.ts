import { Router, type IRouter } from "express";
import { eq, ne, and, inArray } from "drizzle-orm";
import { db, profilesTable, likesTable, connectionsTable } from "@workspace/db";
import {
  GetMatchesResponse,
  GetCompatibilityParams,
  GetCompatibilityResponse,
  GetConnectionsResponse,
} from "@workspace/api-zod";
import { requireAuth } from "./me";

const router: IRouter = Router();

function computeCompatibility(a: typeof profilesTable.$inferSelect, b: typeof profilesTable.$inferSelect) {
  const sharedValues = a.values.filter((v) => (b.values as string[]).includes(v));
  const sharedGoals = a.lifeGoals.filter((g) => (b.lifeGoals as string[]).includes(g));
  const valueScore = Math.min(100, Math.round((sharedValues.length / Math.max(a.values.length, 1)) * 100));
  const goalsScore = Math.min(100, Math.round((sharedGoals.length / Math.max(a.lifeGoals.length, 1)) * 100));
  const timelineMatch = a.relationshipTimeline === b.relationshipTimeline ? 100 : 50;
  const lifestyleScore = Math.round((timelineMatch + valueScore) / 2);
  const overallScore = Math.round((valueScore * 0.4) + (goalsScore * 0.4) + (lifestyleScore * 0.2));

  return { overallScore, valueScore, goalsScore, lifestyleScore, sharedValues, sharedGoals };
}

router.get("/matches", requireAuth as any, async (req: any, res): Promise<void> => {
  const [myProfile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));
  if (!myProfile) {
    res.json([]);
    return;
  }

  const alreadyActed = await db.select().from(likesTable).where(eq(likesTable.fromClerkUserId, req.userId));
  const actedOnIds = alreadyActed.map((l) => l.toProfileId);

  let query = db.select().from(profilesTable)
    .where(and(
      ne(profilesTable.clerkUserId, req.userId),
      eq(profilesTable.verified, true),
    ));

  const candidates = await query;
  const filtered = candidates.filter((p) => !actedOnIds.includes(p.id));

  const myLikes = await db.select().from(likesTable).where(eq(likesTable.fromClerkUserId, req.userId));
  const likedIds = new Set(myLikes.filter((l) => l.action === "like").map((l) => l.toProfileId));

  const matches = filtered.slice(0, 20).map((candidate) => {
    const compat = computeCompatibility(myProfile, candidate);
    return {
      profile: { ...candidate, compatibilityScore: compat.overallScore },
      compatibilityScore: compat.overallScore,
      sharedValues: compat.sharedValues,
      sharedGoals: compat.sharedGoals,
      liked: likedIds.has(candidate.id) ? true : null,
    };
  }).sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  res.json(GetMatchesResponse.parse(matches.map((m) => ({
    ...m,
    profile: {
      ...m.profile,
      createdAt: m.profile.createdAt.toISOString(),
      personalityAnswers: m.profile.personalityAnswers as Array<{question: string; answer: string}>,
    },
  }))));
});

router.get("/matches/:profileId/compatibility", requireAuth as any, async (req: any, res): Promise<void> => {
  const raw = Array.isArray(req.params.profileId) ? req.params.profileId[0] : req.params.profileId;
  const params = GetCompatibilityParams.safeParse({ profileId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [myProfile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));
  const [otherProfile] = await db.select().from(profilesTable).where(eq(profilesTable.id, params.data.profileId));

  if (!myProfile || !otherProfile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const compat = computeCompatibility(myProfile, otherProfile);
  res.json(GetCompatibilityResponse.parse(compat));
});

router.get("/me/connections", requireAuth as any, async (req: any, res): Promise<void> => {
  const connectionsA = await db.select().from(connectionsTable).where(eq(connectionsTable.clerkUserIdA, req.userId));
  const connectionsB = await db.select().from(connectionsTable).where(eq(connectionsTable.clerkUserIdB, req.userId));
  const allConnections = [...connectionsA, ...connectionsB];

  const otherUserIds = allConnections.map((c) =>
    c.clerkUserIdA === req.userId ? c.clerkUserIdB : c.clerkUserIdA
  );

  let profiles: typeof profilesTable.$inferSelect[] = [];
  if (otherUserIds.length > 0) {
    profiles = await db.select().from(profilesTable).where(inArray(profilesTable.clerkUserId, otherUserIds));
  }

  const profileMap = new Map(profiles.map((p) => [p.clerkUserId, p]));

  const result = allConnections.map((c) => {
    const otherId = c.clerkUserIdA === req.userId ? c.clerkUserIdB : c.clerkUserIdA;
    const profile = profileMap.get(otherId);
    if (!profile) return null;
    return {
      id: c.id,
      profile: { ...profile, compatibilityScore: null, createdAt: profile.createdAt.toISOString(), personalityAnswers: profile.personalityAnswers as Array<{question: string; answer: string}> },
      connectedAt: c.connectedAt.toISOString(),
      unreadCount: 0,
    };
  }).filter(Boolean);

  res.json(GetConnectionsResponse.parse(result));
});

export default router;
