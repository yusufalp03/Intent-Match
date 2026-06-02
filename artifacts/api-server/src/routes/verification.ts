import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, verificationsTable, profilesTable } from "@workspace/db";
import {
  GetMyVerificationResponse,
  SubmitVerificationBody,
  SubmitVerificationResponse,
} from "@workspace/api-zod";
import { requireAuth } from "./me";

const router: IRouter = Router();

router.get("/me/verification", requireAuth as any, async (req: any, res): Promise<void> => {
  const [verification] = await db.select().from(verificationsTable).where(eq(verificationsTable.clerkUserId, req.userId));
  if (!verification) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(GetMyVerificationResponse.parse({
    ...verification,
    completedAt: verification.completedAt?.toISOString() ?? null,
  }));
});

router.post("/me/verification", requireAuth as any, async (req: any, res): Promise<void> => {
  const parsed = SubmitVerificationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const status = "verified";
  const completedAt = new Date();

  const existing = await db.select().from(verificationsTable).where(eq(verificationsTable.clerkUserId, req.userId));

  let verification;
  if (existing.length > 0) {
    [verification] = await db.update(verificationsTable)
      .set({ answers: parsed.data.answers, status, completedAt })
      .where(eq(verificationsTable.clerkUserId, req.userId))
      .returning();
  } else {
    [verification] = await db.insert(verificationsTable)
      .values({ clerkUserId: req.userId, answers: parsed.data.answers, status, completedAt })
      .returning();
  }

  await db.update(profilesTable)
    .set({ verified: true })
    .where(eq(profilesTable.clerkUserId, req.userId));

  res.json(SubmitVerificationResponse.parse({
    ...verification,
    completedAt: verification.completedAt?.toISOString() ?? null,
  }));
});

export default router;
