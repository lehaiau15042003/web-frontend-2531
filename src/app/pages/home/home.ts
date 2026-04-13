import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { EmployeeService } from '../../features/employees/services/employee.service';
import { DepartmentService } from '../../features/departments/services/department.service';
import { Employee } from '../../features/employees/models/employee.model';
import { EmployeeStatus } from '../../shared/enums/employee.enum';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: 'home.html',
  styleUrls: ['home.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  employeeCount = signal(0);
  departmentCount = signal(0);
  workingEmployeeCount = signal(0);

  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);
  private cdr = inject(ChangeDetectorRef);
  private sub = new Subscription();

  ngOnInit(): void {
    this.sub.add(
      this.employeeService.getEmployees().subscribe({
        next: (employees: Employee[]) => {
          if (employees && Array.isArray(employees)) {
            this.employeeCount.set(employees.length);
            const workingCount = employees.filter(emp => {
              const status = emp.status?.toString() || '';
              return status === EmployeeStatus.WORKING || 
                     status === 'Working' || 
                     status.toLowerCase() === 'working';
            }).length;
            this.workingEmployeeCount.set(workingCount);
            this.cdr.markForCheck();
          } else {
            this.employeeCount.set(0);
            this.workingEmployeeCount.set(0);
            this.cdr.markForCheck();
          }
        },
        error: () => {
          this.employeeCount.set(0);
          this.workingEmployeeCount.set(0);
          this.cdr.markForCheck();
        }
      })
    );

    this.sub.add(
      this.departmentService.getDepartments().subscribe({
        next: (departments) => {
          if (departments && Array.isArray(departments)) {
            this.departmentCount.set(departments.length);
            this.cdr.markForCheck();
          } else {
            this.departmentCount.set(0);
            this.cdr.markForCheck();
          }
        },
        error: () => {
          this.departmentCount.set(0);
          this.cdr.markForCheck();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
