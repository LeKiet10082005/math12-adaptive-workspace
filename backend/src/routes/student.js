import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { progress } from "../controllers/studentController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.get("/progress", requireAuth, wrap(progress));
export default r;
