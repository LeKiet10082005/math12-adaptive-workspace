import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { submit } from "../controllers/homeworkController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.post("/submit", requireAuth, wrap(submit));
export default r;
