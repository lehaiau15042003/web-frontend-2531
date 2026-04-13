import { ConnectionString } from "../db";
import { Department } from "../entities/department.entity";


export class DepartmentService {
  private repo = ConnectionString.getRepository(Department);

  async create(name: string, description: string) {
    const d = new Department();
    d.name = name;
    d.description = description;
    return this.repo.save(d);
  }

  async findAll() {
    return this.repo.find();
  }

  async update(id: string, data: Partial<Department> ){
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}