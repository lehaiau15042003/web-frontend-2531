import {EmployeeStatus} from '../../../shared/enums/employee.enum';
import {Department} from '../../departments/models/department.model';

export interface Employee {
  id: string;
  name: string;
  position: string;
  department: Department;
  phoneNumber: string;
  email: string;
  status: EmployeeStatus;
  startDate: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}
