import { PositionService } from "../services/position.service";
import { Request, Response } from 'express';

const positionService = new PositionService();

export const createPosition = async(req: Request, res: Response) => {
  try {
    const { name, description, departmentId } = req.body;
    if (!name || !departmentId) {
      return res.status(400).json({ message: 'Name and departmentId are required' });
    }
    const position = await positionService.create(name, description, departmentId);
    return res.status(201).json(position);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const getPosition = async(req: Request, res: Response) => {
  try {
    const data = await positionService.findAll();
    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const updatePosition = async(req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await positionService.update(id, data);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}

export const deletePosition = async(req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await positionService.delete(id);
    return res.status(200).json({ message: "Deleted Successfully", data: result });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
}
