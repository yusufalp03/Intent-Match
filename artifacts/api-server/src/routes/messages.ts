import { Router, type IRouter } from "express";
import { eq, and, or } from "drizzle-orm";
import { db, messagesTable, connectionsTable, profilesTable } from "@workspace/db";
import {
  GetMessagesParams,
  GetMessagesResponse,
  SendMessageParams,
  SendMessageBody,
  GetInboxResponse,
} from "@workspace/api-zod";
import { requireAuth } from "./me";

const router: IRouter = Router();

router.get("/messages/:connectionId", requireAuth as any, async (req: any, res): Promise<void> => {
  const raw = Array.isArray(req.params.connectionId) ? req.params.connectionId[0] : req.params.connectionId;
  const params = GetMessagesParams.safeParse({ connectionId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [connection] = await db.select().from(connectionsTable).where(eq(connectionsTable.id, params.data.connectionId));
  if (!connection || (connection.clerkUserIdA !== req.userId && connection.clerkUserIdB !== req.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.connectionId, params.data.connectionId))
    .orderBy(messagesTable.createdAt);

  res.json(GetMessagesResponse.parse(messages.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
    readAt: m.readAt?.toISOString() ?? null,
  }))));
});

router.post("/messages/:connectionId", requireAuth as any, async (req: any, res): Promise<void> => {
  const raw = Array.isArray(req.params.connectionId) ? req.params.connectionId[0] : req.params.connectionId;
  const params = SendMessageParams.safeParse({ connectionId: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [connection] = await db.select().from(connectionsTable).where(eq(connectionsTable.id, params.data.connectionId));
  if (!connection || (connection.clerkUserIdA !== req.userId && connection.clerkUserIdB !== req.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [message] = await db.insert(messagesTable).values({
    connectionId: params.data.connectionId,
    senderClerkUserId: req.userId,
    content: parsed.data.content,
  }).returning();

  res.status(201).json({
    ...message,
    createdAt: message.createdAt.toISOString(),
    readAt: message.readAt?.toISOString() ?? null,
  });
});

router.get("/inbox", requireAuth as any, async (req: any, res): Promise<void> => {
  const connectionsA = await db.select().from(connectionsTable).where(eq(connectionsTable.clerkUserIdA, req.userId));
  const connectionsB = await db.select().from(connectionsTable).where(eq(connectionsTable.clerkUserIdB, req.userId));
  const allConnections = [...connectionsA, ...connectionsB];

  if (allConnections.length === 0) {
    res.json([]);
    return;
  }

  const otherUserIds = allConnections.map((c) =>
    c.clerkUserIdA === req.userId ? c.clerkUserIdB : c.clerkUserIdA
  );

  const profiles = await db.select().from(profilesTable)
    .where(eq(profilesTable.clerkUserId, otherUserIds[0]));

  const profileMap = new Map<string, typeof profilesTable.$inferSelect>();
  for (const uid of otherUserIds) {
    const [p] = await db.select().from(profilesTable).where(eq(profilesTable.clerkUserId, uid));
    if (p) profileMap.set(uid, p);
  }

  const inboxItems = await Promise.all(allConnections.map(async (c) => {
    const otherId = c.clerkUserIdA === req.userId ? c.clerkUserIdB : c.clerkUserIdA;
    const otherProfile = profileMap.get(otherId);
    if (!otherProfile) return null;

    const msgs = await db.select().from(messagesTable)
      .where(eq(messagesTable.connectionId, c.id))
      .orderBy(messagesTable.createdAt);

    const lastMsg = msgs[msgs.length - 1];
    const unread = msgs.filter((m) => m.senderClerkUserId !== req.userId && !m.readAt).length;

    return {
      connection: {
        id: c.id,
        profile: { ...otherProfile, compatibilityScore: null, createdAt: otherProfile.createdAt.toISOString(), personalityAnswers: otherProfile.personalityAnswers as Array<{question: string; answer: string}> },
        connectedAt: c.connectedAt.toISOString(),
        unreadCount: unread,
      },
      otherProfile: { ...otherProfile, compatibilityScore: null, createdAt: otherProfile.createdAt.toISOString(), personalityAnswers: otherProfile.personalityAnswers as Array<{question: string; answer: string}> },
      lastMessage: lastMsg?.content ?? null,
      lastMessageAt: lastMsg?.createdAt?.toISOString() ?? null,
      unreadCount: unread,
    };
  }));

  res.json(GetInboxResponse.parse(inboxItems.filter(Boolean)));
});

export default router;
