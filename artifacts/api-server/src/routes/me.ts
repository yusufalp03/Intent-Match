import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, profilesTable, verificationsTable, likesTable, connectionsTable, messagesTable } from "@workspace/db";
import {
  GetMyProfileResponse,
  UpsertMyProfileBody,
  UpsertMyProfileResponse,
  GetMyStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
};

router.get("/me/profile", requireAuth, async (req: any, res): Promise<void> => {
  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  res.json(GetMyProfileResponse.parse({ ...profile, compatibilityScore: null }));
});

router.put("/me/profile", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = UpsertMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = { ...parsed.data, clerkUserId: req.userId };

  const existing = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));

  let profile;
  if (existing.length > 0) {
    [profile] = await db.update(profilesTable).set(data).where(eq(profilesTable.clerkUserId, req.userId)).returning();
  } else {
    [profile] = await db.insert(profilesTable).values(data).returning();
  }

  res.json(UpsertMyProfileResponse.parse({ ...profile, compatibilityScore: null }));
});

router.get("/me/stats", requireAuth, async (req: any, res): Promise<void> => {
  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));

  const likesSent = await db.select().from(likesTable)
    .where(eq(likesTable.fromClerkUserId, req.userId));

  const connections = await db.select().from(connectionsTable)
    .where(eq(connectionsTable.clerkUserIdA, req.userId))
    .then(async (a) => {
      const b = await db.select().from(connectionsTable).where(eq(connectionsTable.clerkUserIdB, req.userId));
      return [...a, ...b];
    });

  const messagesSent = await db.select().from(messagesTable)
    .where(eq(messagesTable.senderClerkUserId, req.userId));

  const likesReceived = profile
    ? await db.select().from(likesTable).where(eq(likesTable.toProfileId, profile.id))
    : [];

  res.json(GetMyStatsResponse.parse({
    likesSent: likesSent.filter((l) => l.action === "like").length,
    likesReceived: likesReceived.filter((l) => l.action === "like").length,
    connections: connections.length,
    messagesSent: messagesSent.length,
    profileViews: 0,
  }));
});

export { requireAuth };
export default router;
