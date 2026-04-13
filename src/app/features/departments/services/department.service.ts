import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {Department} from '../models/department.model';
import {HttpClient} from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private apiUrl = 'http://localhost:3000/department';
  constructor(private http: HttpClient) {}

  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>(this.apiUrl);
  }

  createDepartment(name: string, description: string): Observable<Department> {
    return this.http.post<Department>(this.apiUrl, { name, description });
  }

  updateDepartment(id: string, data: Partial<Department>) {
    return this.http.put<Department>(`${this.apiUrl}/${id}`, data );
  }

  deleteDepartment(id: string) {
    return this.http.delete<Department>(`${this.apiUrl}/${id}`);
  }
}
