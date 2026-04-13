import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Position } from '../models/position.model';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PositionService {
  private apiUrl = 'http://localhost:3000/position';
  
  constructor(private http: HttpClient) {}

  getPositions(): Observable<Position[]> {
    return this.http.get<Position[]>(this.apiUrl);
  }

  createPosition(name: string, description: string, departmentId: string): Observable<Position> {
    return this.http.post<Position>(this.apiUrl, { name, description, departmentId });
  }

  updatePosition(id: string, data: Partial<Position>) {
    return this.http.put<Position>(`${this.apiUrl}/${id}`, data);
  }

  deletePosition(id: string) {
    return this.http.delete<Position>(`${this.apiUrl}/${id}`);
  }
}
