import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { tree } from "../controllers/courseController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.get("/tree", requireAuth, wrap(tree));
export default r;
