import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { progress, submissions } from "../controllers/studentController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.get("/progress", requireAuth, wrap(progress));
r.get("/submissions", requireAuth, wrap(submissions));
export default r;
