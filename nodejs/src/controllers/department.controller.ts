import { DepartmentService } from "../services/department.service";
import { Request, Response } from 'express';

const departmentService = new DepartmentService();

export const createDepartment = async(req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    const d = await departmentService.create(name, description);
    return res.status(201).json(d);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const getDepartment = async(req: Request, res: Response) => {
  try {
    const d = await departmentService.findAll();
    return res.status(200).json(d);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const updateDepartment = async(req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const d = await departmentService.update(id, data);
    return res.status(200).json(d);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const deleteDepartment = async(req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const d = await departmentService.delete(id);
    return res.status(200).json({ message: "Deleted Successfully", data: d });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}