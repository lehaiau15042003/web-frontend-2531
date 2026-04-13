import { ConnectionString } from "../db";
import { Position } from "../entities/position.entity";

export class PositionService {
  private repo = ConnectionString.getRepository(Position);

  async create(name: string, description: string, departmentId: string) {
    const position = new Position();
    position.name = name;
    position.description = description;
    position.departmentId = departmentId;
    return this.repo.save(position);
  }

  async findAll() {
    return this.repo.find();
  }

  async update(id: string, data: Partial<Position> ){
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}