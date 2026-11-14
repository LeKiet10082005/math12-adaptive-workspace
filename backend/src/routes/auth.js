import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { login, me } from "../controllers/authController.js";
import { wrap } from "./wrap.js";

const r = Router();
r.post("/login", wrap(login));
r.get("/me", requireAuth, wrap(me));
export default r;
