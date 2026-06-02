import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, likesTable, connectionsTable, profilesTable } from "@workspace/db";
import { SendLikeBody, SendLikeResponse } from "@workspace/api-zod";
import { requireAuth } from "./me";

const router: IRouter = Router();

router.post("/likes", requireAuth as any, async (req: any, res): Promise<void> => {
  const parsed = SendLikeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { targetProfileId, action } = parsed.data;

  const existing = await db.select().from(likesTable).where(
    and(
      eq(likesTable.fromClerkUserId, req.userId),
      eq(likesTable.toProfileId, targetProfileId),
    )
  );

  if (existing.length > 0) {
    await db.update(likesTable).set({ action }).where(
      and(
        eq(likesTable.fromClerkUserId, req.userId),
        eq(likesTable.toProfileId, targetProfileId),
      )
    );
  } else {
    await db.insert(likesTable).values({ fromClerkUserId: req.userId, toProfileId: targetProfileId, action });
  }

  let isMatch = false;
  let connectionId: number | null = null;

  if (action === "like") {
    const [targetProfile] = await db.select().from(profilesTable).where(eq(profilesTable.id, targetProfileId));
    if (targetProfile) {
      const [myProfile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, req.userId));
      if (myProfile) {
        const theirLike = await db.select().from(likesTable).where(
          and(
            eq(likesTable.fromClerkUserId, targetProfile.clerkUserId),
            eq(likesTable.toProfileId, myProfile.id),
            eq(likesTable.action, "like"),
          )
        );

        if (theirLike.length > 0) {
          const existingConnection = await db.select().from(connectionsTable).where(
            and(
              eq(connectionsTable.clerkUserIdA, req.userId),
              eq(connectionsTable.clerkUserIdB, targetProfile.clerkUserId),
            )
          );

          if (existingConnection.length === 0) {
            const [conn] = await db.insert(connectionsTable).values({
              clerkUserIdA: req.userId,
              clerkUserIdB: targetProfile.clerkUserId,
            }).returning();
            connectionId = conn.id;
          } else {
            connectionId = existingConnection[0].id;
          }

          isMatch = true;
        }
      }
    }
  }

  res.json(SendLikeResponse.parse({ action, isMatch, connectionId }));
});

export default router;
