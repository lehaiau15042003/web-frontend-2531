import { Router } from "express";
import { createDepartment, deleteDepartment, getDepartment, updateDepartment } from "../controllers/department.controller";

const router = Router();

router.post("/", createDepartment);
router.get("/", getDepartment);
router.put("/:id", updateDepartment);
router.delete("/:id", deleteDepartment);

export default router;
