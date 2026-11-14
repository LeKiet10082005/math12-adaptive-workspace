import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { documents } from "../controllers/topicController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.get("/:topicId/documents", requireAuth, wrap(documents));
export default r;
