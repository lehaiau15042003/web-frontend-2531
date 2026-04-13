import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  deleteDoc,
  doc,
  setDoc
} from '@angular/fire/firestore';
import { serverTimestamp } from 'firebase/firestore';
import { Observable } from 'rxjs';
import { Employee } from '../models/employee.model';
import {HttpClient} from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class EmployeeService {

  constructor(private http: HttpClient ) {}

  private firestore = inject(Firestore);
  private employeesCol = collection(this.firestore, 'Employees');

  getEmployees(): Observable<Employee[]> {
    return collectionData(this.employeesCol, { idField: 'id' }) as Observable<Employee[]>;
  }

  addEmployee(data: Partial<Employee>) {
    return addDoc(this.employeesCol, {
      ...data,
      createdAt: serverTimestamp()
    });
  }

  updateEmployee(id: string, data: Partial<Employee>) {
    return setDoc(
      doc(this.firestore, 'Employees', id),
      {
        ...data,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  }

  deleteEmployee(id: string) {
    return deleteDoc(doc(this.firestore, 'Employees', id));
  }
}
