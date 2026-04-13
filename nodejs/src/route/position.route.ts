import { Router } from "express";
import { createPosition, deletePosition, getPosition, updatePosition } from "../controllers/position.controller";

const router = Router();

router.post("/", createPosition);
router.get("/", getPosition);
router.put("/:id", updatePosition);
router.delete("/:id", deletePosition);

export default router;

