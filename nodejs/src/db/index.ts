import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Department } from '../entities/department.entity';
import { Position } from '../entities/position.entity';

export const ConnectionString = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: 'root',
  database: 'companydb',
  synchronize: true,
  entities: [Department, Position],
});
