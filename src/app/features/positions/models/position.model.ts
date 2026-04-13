import { Department } from '../../departments/models/department.model';

export interface Position {
  id: string;
  name: string;
  description?: string;
  departmentId: string;
  department: Department;
  createdAt: Date;
  updatedAt: Date;
}
