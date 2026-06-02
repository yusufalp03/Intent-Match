import { Router, type IRouter } from "express";
import healthRouter from "./health";
import meRouter from "./me";
import verificationRouter from "./verification";
import matchesRouter from "./matches";
import likesRouter from "./likes";
import profilesRouter from "./profiles";
import messagesRouter from "./messages";

const router: IRouter = Router();

router.use(healthRouter);
router.use(meRouter);
router.use(verificationRouter);
router.use(matchesRouter);
router.use(likesRouter);
router.use(profilesRouter);
router.use(messagesRouter);

export default router;
