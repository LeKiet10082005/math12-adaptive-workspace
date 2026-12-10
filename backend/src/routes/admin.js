import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { analytics, classGroups, createTopic, updateDocument } from "../controllers/adminController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.use(requireAuth, requireAdmin);
r.get("/class-groups", wrap(classGroups));
r.get("/analytics", wrap(analytics));
r.post("/topics", wrap(createTopic));
r.put("/documents/:id", wrap(updateDocument));
export default r;
